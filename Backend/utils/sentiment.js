// utils/sentiment.js
import * as tf from '@tensorflow/tfjs';
import use from '@tensorflow-models/universal-sentence-encoder';
import LogisticRegression from 'ml-logistic-regression';

// Dataset ampliado de entrenamiento (positivo, negativo, neutral, todo en español)
const trainData = [
  // POSITIVAS
  { text: "Hoy me siento increíble", sentiment: "pos" },
  { text: "Estoy muy feliz", sentiment: "pos" },
  { text: "Todo salió perfecto", sentiment: "pos" },
  { text: "Me encanta cómo va mi día", sentiment: "pos" },
  { text: "Estoy agradecido por lo que tengo", sentiment: "pos" },
  { text: "¡Qué buena noticia recibí!", sentiment: "pos" },
  { text: "Me siento motivado", sentiment: "pos" },
  { text: "He logrado mucho hoy", sentiment: "pos" },
  { text: "Estoy muy animado", sentiment: "pos" },
  { text: "Hoy todo es alegría", sentiment: "pos" },
  { text: "Me fue muy bien en el trabajo", sentiment: "pos" },
  { text: "Estoy de buen humor", sentiment: "pos" },
  { text: "Hoy tengo mucha energía", sentiment: "pos" },
  { text: "Todo está saliendo bien", sentiment: "pos" },
  { text: "Tengo esperanza en el futuro", sentiment: "pos" },
  { text: "Me siento orgulloso de mí mismo", sentiment: "pos" },
  { text: "Qué día tan maravilloso", sentiment: "pos" },
  { text: "Me gusta cómo estoy avanzando", sentiment: "pos" },
  { text: "Hoy pude con todo", sentiment: "pos" },
  { text: "Nada puede arruinar mi ánimo", sentiment: "pos" },

  // NEGATIVAS
  { text: "Hoy me siento muy triste", sentiment: "neg" },
  { text: "No tengo ganas de nada", sentiment: "neg" },
  { text: "Nada salió bien", sentiment: "neg" },
  { text: "Estoy muy cansado y desmotivado", sentiment: "neg" },
  { text: "Me siento solo", sentiment: "neg" },
  { text: "Fue un día horrible", sentiment: "neg" },
  { text: "Nada tiene sentido para mí", sentiment: "neg" },
  { text: "Estoy muy frustrado", sentiment: "neg" },
  { text: "Estoy decepcionado de mí mismo", sentiment: "neg" },
  { text: "No encuentro razones para sonreír", sentiment: "neg" },
  { text: "No me gusta cómo me siento", sentiment: "neg" },
  { text: "Estoy harto de todo", sentiment: "neg" },
  { text: "Me siento ansioso y preocupado", sentiment: "neg" },
  { text: "Odio los días así", sentiment: "neg" },
  { text: "Hoy me siento fatal", sentiment: "neg" },
  { text: "Siento que no avanzo", sentiment: "neg" },
  { text: "Todo salió mal hoy", sentiment: "neg" },
  { text: "No quiero hablar con nadie", sentiment: "neg" },
  { text: "Siento que nada importa", sentiment: "neg" },
  { text: "Estoy agotado emocionalmente", sentiment: "neg" },

  // NEUTRALES
  { text: "Hoy fue un día normal", sentiment: "neu" },
  { text: "No pasó nada especial", sentiment: "neu" },
  { text: "Todo estuvo tranquilo", sentiment: "neu" },
  { text: "Nada fuera de lo común", sentiment: "neu" },
  { text: "Fue un día como cualquier otro", sentiment: "neu" },
  { text: "No tengo mucho que decir", sentiment: "neu" },
  { text: "Mi día fue regular", sentiment: "neu" },
  { text: "Todo estuvo igual que siempre", sentiment: "neu" },
  { text: "Sin novedades", sentiment: "neu" },
  { text: "Hoy fue un día cualquiera", sentiment: "neu" },
  { text: "No sentí nada en particular", sentiment: "neu" },
  { text: "Nada interesante sucedió", sentiment: "neu" },
  { text: "No cambió mucho mi ánimo", sentiment: "neu" },
  { text: "La jornada estuvo neutral", sentiment: "neu" },
  { text: "Mi estado es estable", sentiment: "neu" },
  { text: "Sin emociones fuertes", sentiment: "neu" },
  { text: "No hubo cambios hoy", sentiment: "neu" },
  { text: "Fue un día simple", sentiment: "neu" },
  { text: "No fue ni bueno ni malo", sentiment: "neu" },
  { text: "Todo se mantuvo igual", sentiment: "neu" },
];

const SENTIMENT_MAP = { 'pos': 2, 'neu': 1, 'neg': 0 };
const SENTIMENT_MAP_INV = ['neg', 'neu', 'pos'];

let modelUSE = null;
let logistic = null;

export const loadSentimentModel = async () => {
  if (modelUSE && logistic) return; // Ya cargado

  modelUSE = await use.load();

  // Entrenamiento: embeddings para todos los textos de una vez
  const texts = trainData.map(sample => sample.text);
  const embeddings = await modelUSE.embed(texts);
  const embeddingsArray = await embeddings.array();

  // Forzar arrays planos normales para el modelo
  const xTrain = Array.from(embeddingsArray);
  const yTrain = Array.from(trainData.map(sample => SENTIMENT_MAP[sample.sentiment]));

  logistic = new LogisticRegression({ numSteps: 200, learningRate: 5e-2 });
  logistic.train(xTrain, yTrain);
};

export const predictSentiment = async (text) => {
  await loadSentimentModel();
  const emb = await modelUSE.embed(text);
  const input = emb.arraySync()[0];
  const [pred] = logistic.predict([input]);
  return SENTIMENT_MAP_INV[Math.round(pred)];
};
