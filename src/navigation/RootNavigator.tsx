import { Ionicons } from '@expo/vector-icons';
import { BottomTabNavigationOptions, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { ComponentProps, ComponentType } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';
import ActivityGradingScreen from '../screens/teacher/GradingScreen';
import AttendanceScreen from '../screens/teacher/AttendanceScreen';
import AssignmentsScreen from '../screens/director/AssignmentsScreen';
import CoursesScreen from '../screens/director/CoursesScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import NewsScreen from '../screens/student/NewsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PublishActivityScreen from '../screens/teacher/PublishActivityScreen';
import PublishNewsScreen from '../screens/director/PublishNewsScreen';
import ScheduleScreen from '../screens/student/ScheduleScreen';
import UploadActivityScreen from '../screens/student/UploadActivityScreen';
import { useAuth } from '../store/auth';
import { useTheme } from '../theme';
import { Role } from '../types';

type IconName = ComponentProps<typeof Ionicons>['name'];
interface TabDef { name: string; component: ComponentType; icon: IconName }

/** Pestañas del Bottom Navigation por rol. Agregar una pantalla = agregar una línea. */
const TABS: Record<Role, TabDef[]> = {
  student: [
    { name: 'Actividades', component: UploadActivityScreen, icon: 'cloud-upload-outline' },
    { name: 'Horario', component: ScheduleScreen, icon: 'calendar-outline' },
    { name: 'Noticias', component: NewsScreen, icon: 'newspaper-outline' },
    { name: 'Perfil', component: ProfileScreen, icon: 'person-outline' },
  ],
  teacher: [
    { name: 'Publicar', component: PublishActivityScreen, icon: 'create-outline' },
    { name: 'Asistencia', component: AttendanceScreen, icon: 'checkmark-done-outline' },
    { name: 'Calificar', component: ActivityGradingScreen, icon: 'ribbon-outline' },
    { name: 'Perfil', component: ProfileScreen, icon: 'person-outline' },
  ],
  director: [
    { name: 'Noticias', component: PublishNewsScreen, icon: 'megaphone-outline' },
    { name: 'Cursos', component: CoursesScreen, icon: 'school-outline' },
    { name: 'Docentes', component: AssignmentsScreen, icon: 'people-outline' },
    { name: 'Perfil', component: ProfileScreen, icon: 'person-outline' },
  ],
};

const Tab = createBottomTabNavigator();

function RoleTabs({ role }: { role: Role }) {
  const c = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
      } satisfies BottomTabNavigationOptions}
    >
      {TABS[role].map((t) => (
        <Tab.Screen
          key={t.name}
          name={t.name}
          component={t.component}
          options={{ tabBarIcon: ({ color, size }) => <Ionicons name={t.icon} color={color} size={size} /> }}
        />
      ))}
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();
  const scheme = useColorScheme();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer theme={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      {user ? <RoleTabs role={user.role} /> : <LoginScreen />}
    </NavigationContainer>
  );
}
