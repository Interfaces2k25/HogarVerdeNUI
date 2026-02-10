import { useState, useEffect, useRef } from "react";

/**
 * Hook personalizado que encapsula la API Web Speech para
 * realizar reconocimiento de voz en el navegador.
 *
 * @function useVoiceRecognition
 *
 * @param {Function} onResult
 * Callback que se ejecuta cuando el reconocimiento de voz
 * devuelve un resultado final. Recibe como parámetro el
 * texto reconocido.
 *
 * @returns {Object} Objeto con el estado y acciones del reconocimiento
 *
 * @returns {boolean} return.isSupported
 * Indica si el navegador soporta la API SpeechRecognition.
 *
 * @returns {boolean} return.isListening
 * Indica si el reconocimiento de voz está activo.
 *
 * @returns {Function} return.startListening
 * Inicia el reconocimiento de voz (si el navegador lo soporta).
 */
const useVoiceRecognition = (onResult) => {

  // Detecta si el navegador soporta reconocimiento de vo
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  // Booleano que indica si la API está disponible
  const isSupported = !!SpeechRecognition;

  useEffect(() => {
    if (!isSupported) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "es-ES";
    recognition.continuous = false;
    recognition.interimResults = false;

    // Obtiene el texto reconocido y lo envía al componente
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      onResult(text);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error("Error en reconocimiento:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
  }, [SpeechRecognition, onResult, isSupported]);

  // Inicia el reconocimiento de voz
  const startListening = () => {
    if (!isSupported || !recognitionRef.current) return;
    try {
      setIsListening(true);
      recognitionRef.current.start();
    } catch {
      console.warn("Ya está escuchando...");
    }
  };

  // Lo que el hook expone al componente
  return {
    isSupported,
    isListening,
    startListening: isSupported ? startListening : () => { }
  };
};

export default useVoiceRecognition;
