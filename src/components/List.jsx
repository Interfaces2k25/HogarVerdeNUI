import Card from "./Card";
import SearchBar from "./SearchBar";
import { useMemo, useState } from "react";

import useVoiceRecognition from "../hooks/useVoiceRecognition";
import { Mic } from "lucide-react"; // npm install lucide-react


//useState para manejar el estado de la búsqueda, useMemo para optimizar cálculos de filtrado y categorías

/**
 * ProductListGeneric component displays a list of products filtered by search term and categorized.
 *
 * @param {Object} props - The component props.
 * @param {Array} props.products - The list of products to display.
 * @param {Array} props.categories - The list of categories to filter products by.
 * @returns {JSX.Element} The rendered component.
 */
function ProductListGeneric({ products = [] }) {
  const [searchTerm, setSearchTerm] = useState(""); //Guarda lo que escribe el usuario en el buscador

  const voice = useVoiceRecognition((text) => {
    setSearchTerm(text);
  });

  //Si el usuario no ha introducido nada, se muestran todos los productos
  const filteredProducts = useMemo(() => {
    if (!searchTerm) return products;

    //Busca el productos cuyo nombre incluye el término de búsqueda (case insensitive)
    const term = searchTerm.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name &&
        p.name.toLowerCase().includes(term)
    );
  }, [searchTerm, products]);

  //Se generan las categorías a partir de los productos filtrados
  const categories = useMemo(() => {
    return [
      ...new Set( //Elimina categorías duplicadas
        filteredProducts
          .map((p) => p.category) //Extrae categorías de los productos
          .filter(Boolean) //Elimina valores null/undefined
      ),
    ];
  }, [filteredProducts]);

  //Detectar si el dispositivo en el que estamos es móvil
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);

  //GESTO SWIPE PARA MÓVIL
  //Guarda la posición inicial del dedo en la pantalla
  const [touchStartX, setTouchStartX] = useState(null);

  //Detecta donde empieza el gesto táctil
  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  //Calcula cuánto se ha desplazado el dedo
  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchEndX - touchStartX;

    // Swipe horizontal a la derecha para activar la búsqueda de voz
    if (diffX > 50 && voice.isSupported) {
      voice.startListening();
    }

    setTouchStartX(null);
  };


  return (
    <div className="flex flex-col w-full gap-12 px-6">
      <h1 className="pt-10 text-3xl font-bold text-center text-[var(--color-primary)]">
        NUESTROS PRODUCTOS
      </h1>

      <div
        className="relative z-10 flex flex-col w-full max-w-lg mx-auto mb-6"
        onTouchStart={isMobile ? handleTouchStart : undefined} //Detectar el inicio del gesto del swipe solo en móvil
        onTouchEnd={isMobile ? handleTouchEnd : undefined} //Detectar el final del gesto y activa el reconocimiento de voz
      >
        <SearchBar
          searchTerm={searchTerm} //Valor actual del input
          onSearchChange={setSearchTerm} //Función que actualiza el estado
          placeholder="Buscar plantas por nombre..."
          className={!isMobile ? "pr-12" : ""} //Para el micrófono
        />

        {/* Swipe sólo para móvil */}
        {isMobile && voice.isSupported && (
          <p className="mt-2 text-sm text-center text-gray-500 select-none">
            Desliza <span className="inline-block mx-1">→</span> para buscar por voz
          </p>
        )}

        {/* Botón de voz solo si es desktop y soporta reconocimiento */}
        {!isMobile && voice.isSupported && (
          <button
            onClick={voice.startListening}
            className={`absolute right-3 top-[33%] -translate-y-1/2 transition
              ${voice.isListening
                ? "text-red-500 animate-pulse"
                : "text-gray-400 hover:text-[var(--color-primary)]"
              }`}
            title="Buscar por voz"
          >
            <Mic size={20} />
          </button>
        )}
      </div>


      {filteredProducts.length === 0 && ( // Mensaje si no hay productos que coincidan con la búsqueda
        <p className="mt-10 italic text-center text-[var(--color-error)]">
          No hay productos que coincidan con la búsqueda
        </p>
      )}


      {categories.map((category) => { //Filtrar los productos según su categoría
        const productosFiltrados = filteredProducts.filter(
          (p) => p.category === category
        );

        return (
          <section key={category}>
            <h2 className="pt-10 text-lg font-semibold underline text-[var(--color-primary)]">
              {category}
            </h2>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {productosFiltrados.map((p) => (
                <Card
                  key={p.id}
                  image={p.image}
                  name={p.name}
                  price={p.price}
                  to={`/producto/${p.id}`}
                >
                  {p.description}
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default ProductListGeneric;
