import { ImageSourcePropType } from 'react-native';

/**
 * Portadas locales de las materias, por id de materia. Si una materia no está aquí
 * (ni trae `imageUrl`), la tarjeta muestra una portada de color con el ícono de la materia.
 *
 * Para agregar una: guarda la imagen en assets/images/subjects/ y registra aquí su `require`.
 * Metro resuelve los `require` al compilar, por eso solo se agregan líneas de archivos que ya existen.
 */
export const SUBJECT_IMAGES: Record<string, ImageSourcePropType> = {
  // s1: require('../../assets/images/subjects/matematicas.jpg'),
  // s2: require('../../assets/images/subjects/idiomas.jpg'),
  // s3: require('../../assets/images/subjects/historia.jpg'),
  // s4: require('../../assets/images/subjects/ciencias.jpg'),
  // s5: require('../../assets/images/subjects/ingles.jpg'),
  // s6: require('../../assets/images/subjects/educacion-fisica.jpg'),
};
