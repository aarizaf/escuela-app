import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SubjectActivitiesScreen, { StudentStackParams } from './SubjectActivitiesScreen';
import SubjectsScreen from './SubjectsScreen';
import SubmitActivityScreen from './SubmitActivityScreen';

const Stack = createNativeStackNavigator<StudentStackParams>();

// Cada pantalla dibuja su propio AppHeader, por eso se oculta el encabezado nativo.
export default function StudentHomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Materias" component={SubjectsScreen} />
      <Stack.Screen name="Actividades" component={SubjectActivitiesScreen} />
      <Stack.Screen name="Entrega" component={SubmitActivityScreen} />
    </Stack.Navigator>
  );
}
