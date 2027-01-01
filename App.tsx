import 'react-native-gesture-handler';

// Import React and Component
import React from 'react';

// Import Navigators from React Navigation
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import Screens
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DrawerNavigationRoutes from './src/screens/DrawerNavigationRoutes';
import StudentApp from './src/students/StudentApp';
import ExploreScreen from './src/screens/DrawerScreens/ExploreScreen';
import ApiTestScreen from './src/screens/ApiTestScreen';
import TeacherApp from './src/teachers/TeacherApp';
import CommonDashboardScreen from './src/screens/CommonDashboardScreen';


const Stack = createStackNavigator();

const Auth = () => {
  // Stack Navigator for Login and Sign up Screen
  return (
    <Stack.Navigator initialRouteName="LoginScreen">
      <Stack.Screen
        name="ApiTestScreen"
        component={ApiTestScreen}
        options={{
          headerShown: false
        }}
      />
      <Stack.Screen
        name="HomeScreen"
        component={StudentApp}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
        options={{
          headerShown: false
        }}
      />
      <Stack.Screen
        name="RegisterScreen"
        component={RegisterScreen}
        options={{
          title: 'Register', //Set Header Title
          headerStyle: {
            backgroundColor: '#764ba2', //Set Header color
          },
          headerTintColor: '#fff', //Set Header text color
          headerTitleStyle: {
            fontWeight: 'bold', //Set Header text style
          },
        }}
      />
    </Stack.Navigator>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="SplashScreen">
          <Stack.Screen
            name="SplashScreen"
            component={SplashScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Auth"
            component={Auth}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TeacherApp"
            component={TeacherApp}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="StudentHome"
            component={StudentApp}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CommonApp"
            component={CommonDashboardScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DrawerNavigationRoutes"
            component={DrawerNavigationRoutes}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ExploreScreen"
            component={ExploreScreen}
            options={{
              title: 'Explore',
              headerStyle: {
                backgroundColor: '#764ba2',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;