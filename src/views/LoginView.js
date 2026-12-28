import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  ImageBackground
} from 'react-native';
import { AuthController } from '../controllers/AuthController';

// Importações PNG nativas
import logoSigo from '../../assets/logo-sigo.png';
import repeatingTriangles from '../../assets/repeating-triangles.png';

export function LoginView({ navigation }) {
  const [username, setUsername] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Por favor, preencha o usuário e a senha.');
      return;
    }

    setLoading(true);
    try {
      const usuario = await AuthController.login(username, senha);
      if (usuario) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'OrdensServico', params: { usuario } }],
        });
      } else {
        Alert.alert('Erro de Acesso', 'Usuário ou senha inválidos.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground 
      source={repeatingTriangles} 
      style={styles.container}
      resizeMode="repeat"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {/* Card Principal do Login */}
          <View style={styles.cardLogin}>
            
            {/* Logo da Empresa */}
            <View style={styles.logoContainer}>
              <Image 
                source={logoSigo} 
                style={styles.logoImage} 
                resizeMode="contain"
              />
            </View>

            <Text style={styles.cardHeader}>Acesso ao Sistema</Text>
            <Text style={styles.cardSubheader}>Identifique-se para gerenciar ordens de serviço</Text>

            {/* Campo Usuário */}
            <Text style={styles.label}>Usuário</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Digite seu usuário"
                placeholderTextColor="#94a3b8"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            {/* Campo Senha */}
            <Text style={styles.label}>Senha</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Digite sua senha"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
              />
              <TouchableOpacity 
                onPress={() => setMostrarSenha(!mostrarSenha)} 
                style={styles.eyeButton}
              >
                <Text style={styles.eyeText}>{mostrarSenha ? 'Ocultar' : 'Ver'}</Text>
              </TouchableOpacity>
            </View>

            {/* Botão Entrar */}
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Entrar no Sistema</Text>
              )}
            </TouchableOpacity>

            {/* Rodapé Interno */}
            <View style={styles.footerContainer}>
              <Text style={styles.footerText}>
                SIGO © {new Date().getFullYear()} • Todos os direitos reservados
              </Text>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#1E293B' 
  },
  scrollContent: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    padding: 20 
  },

  cardLogin: {
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
    padding: 24,
    alignItems: 'stretch',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    overflow: 'hidden'
  },
  
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 150,
    marginBottom: 10,
    marginTop: -10,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: 180,
    transform: [{ scale: 1.45 }],
  },
  
  cardHeader: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', textAlign: 'center' },
  cardSubheader: { fontSize: 13, color: '#475569', textAlign: 'center', marginBottom: 20, marginTop: 4 },
  
  label: { fontSize: 13, fontWeight: '600', color: '#1E293B', marginBottom: 6 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  input: { flex: 1, height: 48, color: '#0F172A', fontSize: 15 },
  eyeButton: { padding: 8 },
  eyeText: { color: '#2563EB', fontSize: 12, fontWeight: '600' },

  button: {
    backgroundColor: '#2563EB',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    elevation: 2,
  },
  buttonDisabled: { backgroundColor: '#93C5FD' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },

  footerContainer: { marginTop: 24, borderTopWidth: 1, borderTopColor: '#CBD5E1', paddingTop: 12 },
  footerText: { textAlign: 'center', color: '#64748B', fontSize: 11 },
});