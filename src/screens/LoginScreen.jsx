
import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  Text,
  ScrollView,
  Image,
  Keyboard,
  TouchableOpacity,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import Loader from '../components/Loader';
import styles from '../components/Styles';
import apiUrl from '../../config';

const LoginScreen = ({ navigation }: any) => {
  const [userName, setUserName] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errortext, setErrortext] = useState('');

  const passwordInputRef = useRef < TextInput > (null);


  const handleSubmitPress = async () => {
    setErrortext('');

    if (!userName.trim()) {
      Alert.alert('Validation', 'Please enter username');
      return;
    }

    if (!userPassword) {
      Alert.alert('Validation', 'Please enter password');
      return;
    }

    setLoading(true);

    try {
      console.log('STEP 1: Sending login request');

      const response = await axios.post(
        `${apiUrl}/login`,
        {
          username: userName.trim(),
          password: userPassword,
        },
        {
          timeout: 30000,
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      );


      const responseData = response.data;
      const user = responseData.user;
      const token = responseData.access_token;

      if (!token || !user?.id) {
        throw new Error('Invalid login response: token or user ID missing');
      }

      await AsyncStorage.setItem('access_token', String(token));

      await AsyncStorage.setItem('user_id', String(user.id));

      await AsyncStorage.setItem('user', JSON.stringify(user));
      const role = String(user.role).toLowerCase();
      const destination = role === 'teacher'
        ? 'TeacherApp'
        : role === 'student'
          ? 'StudentHome'
          : 'CommonApp';
      await AsyncStorage.setItem('user_role', role);

      const rootNavigation = navigation.getParent();
      if (!rootNavigation) {
        throw new Error('Unable to navigate to the signed-in screen');
      }

      rootNavigation.reset({
        index: 0,
        routes: [{ name: destination, params: { user } }],
      });


    } catch (error) {
      console.log('LOGIN ERROR:', error);
      console.log('ERROR MESSAGE:', error?.message);
      console.log('ERROR STACK:', error?.stack);

      setErrortext(
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <View style={styles.mainBody}>
      <Loader loading={loading} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
        }}>

        <KeyboardAvoidingView enabled>
          <View style={{ alignItems: 'center' }}>
            <Image
              source={require('../assets/Image/logo.png')}
              style={{
                width: '100%',
                height: 100,
                resizeMode: 'contain',
                margin: 30,
              }}
            />
          </View>

          <View style={styles.SectionStyle}>
            <TextInput
              style={styles.inputStyle}
              value={userName}
              onChangeText={setUserName}
              placeholder="Enter Username"
              placeholderTextColor="#FFFFFF"
              autoCapitalize="none"
              keyboardType="default"
              returnKeyType="next"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
              underlineColorAndroid="#f000"
              blurOnSubmit={false}
            />
          </View>

          <View style={styles.SectionStyle}>
            <TextInput
              style={styles.inputStyle}
              value={userPassword}
              onChangeText={setUserPassword}
              placeholder="Enter Password"
              placeholderTextColor="#FFFFFF"
              ref={passwordInputRef}
              onSubmitEditing={Keyboard.dismiss}
              secureTextEntry
              underlineColorAndroid="#f000"
              returnKeyType="done"
            />
          </View>

          {!!errortext && (
            <Text style={styles.errorTextStyle}>
              {errortext}
            </Text>
          )}

          <TouchableOpacity
            style={styles.buttonStyle}
            activeOpacity={0.5}
            onPress={handleSubmitPress}
            disabled={loading}>

            <Text style={styles.buttonTextStyle}>
              {loading ? 'PLEASE WAIT...' : 'LOGIN'}
            </Text>

          </TouchableOpacity>
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default LoginScreen;
