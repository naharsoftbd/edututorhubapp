import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  View,
  StyleSheet,
  Image
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const SplashScreen = ({ navigation }) => {
  //State for ActivityIndicator animation
  const [animating, setAnimating] = useState(true);

  useEffect(() => {
    let active = true;
    let timeout;

    const restoreSession = async () => {
      try {
        const [userId, role] = await Promise.all([
          AsyncStorage.getItem('user_id'),
          AsyncStorage.getItem('user_role'),
        ]);

        timeout = setTimeout(() => {
          if (!active) {
            return;
          }

          setAnimating(false);
          let destination = 'Auth';
          if (userId) {
            destination = role === 'teacher'
              ? 'TeacherApp'
              : role === 'student'
                ? 'StudentHome'
                : 'CommonApp';
          }
          navigation.replace(destination);
        }, 5000);
      } catch (error) {
        console.error('Failed to restore saved login:', error);
        if (active) {
          setAnimating(false);
          navigation.replace('Auth');
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/Image/logo.png')}
        style={{ width: '90%', resizeMode: 'contain', margin: 30 }}
      />
      <ActivityIndicator
        animating={animating}
        color="#FFFFFF"
        size="large"
        style={styles.activityIndicator}
      />
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#764ba2',
  },
  activityIndicator: {
    alignItems: 'center',
    height: 80,
  },
});