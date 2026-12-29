import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, Linking, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { OrdemServicoController } from '../controllers/OrdemServicoController';

export function MapaView({ route, navigation }) {
  const { os } = route.params || {};

  // Coordenada padrão caso o endereço não seja encontrado (Resende-RJ)
  const [coords, setCoords] = useState({
    latitude: Number(os?.Latitude) || -22.4688,
    longitude: Number(os?.Longitude) || -44.4500,
  });
  const [buscandoLocal, setBuscandoLocal] = useState(false);

  const enderecoCompleto = [os?.EnderecoCliente, os?.CepCliente, 'Brasil']
    .filter(Boolean)
    .join(', ');

  useEffect(() => {
    if (!os?.Latitude && !os?.Longitude && os?.EnderecoCliente) {
      geocodificarEndereco();
    }
  }, [os]);

  const geocodificarEndereco = async () => {
    try {
      setBuscandoLocal(true);
      const query = encodeURIComponent(enderecoCompleto);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`,
        {
          headers: {
            'User-Agent': 'SigoApp/1.0 (com.vorkkitos.sigoapp)',
          },
        }
      );
      const data = await response.json();

      if (data && data.length > 0) {
        setCoords({
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon),
        });
      }
    } catch (error) {
      console.log('Erro ao geocodificar endereço:', error);
    } finally {
      setBuscandoLocal(false);
    }
  };

  const abrirNoGpsExterno = () => {
    const destino = os?.EnderecoCliente
      ? encodeURIComponent(`${os.EnderecoCliente}${os.CepCliente ? `, ${os.CepCliente}` : ''}`)
      : `${coords.latitude},${coords.longitude}`;

    const url = `https://www.google.com/maps/search/?api=1&query=${destino}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'Não foi possível abrir o aplicativo de mapas.');
    });
  };

  const handleFinalizarOS = () => {
    Alert.alert(
      'Finalizar OS',
      `Deseja realmente finalizar a Ordem de Serviço #${os?.Id}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await OrdemServicoController.finalizarOrdem(os.Id);
              Alert.alert('Sucesso', 'Ordem de Serviço finalizada com sucesso!');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível finalizar a OS.');
            }
          },
        },
      ]
    );
  };

  const tituloPopup = `OS #${os?.Id || ''} - ${os?.NomeCliente || 'Cliente'}`.replace(/'/g, "\\'");

  const mapHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #E2E8F0; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          var map = L.map('map', { zoomControl: false }).setView([${coords.latitude}, ${coords.longitude}], 16);
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
          }).addTo(map);
          L.marker([${coords.latitude}, ${coords.longitude}]).addTo(map)
            .bindPopup('${tituloPopup}')
            .openPopup();
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        key={`${coords.latitude}-${coords.longitude}`}
        style={styles.map}
        originWhitelist={['*']}
        source={{ html: mapHtml }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />

      {buscandoLocal && (
        <View style={styles.loadingBadge}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={styles.loadingText}>Localizando endereço...</Text>
        </View>
      )}

      <View style={styles.actionPanel}>
        <Text style={styles.osTitle}>
          OS #{os?.Id} • {os?.NomeCliente || 'Cliente'}
        </Text>

        <Text style={styles.osAddress} numberOfLines={2}>
          📍 {os?.EnderecoCliente || 'Endereço não cadastrado'}
          {os?.CepCliente ? ` (CEP: ${os.CepCliente})` : ''}
        </Text>

        <TouchableOpacity style={styles.btnGps} onPress={abrirNoGpsExterno}>
          <Text style={styles.btnGpsText}>Abrir Rota no Google Maps / GPS</Text>
        </TouchableOpacity>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.btnVoltar} onPress={() => navigation.goBack()}>
            <Text style={styles.btnVoltarText}>Voltar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnFinalizar} onPress={handleFinalizarOS}>
            <Text style={styles.btnFinalizarText}>Finalizar OS</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E293B' },
  map: { flex: 1 },
  loadingBadge: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
    gap: 8,
  },
  loadingText: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  actionPanel: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: '#E2E8F0',
    padding: 18,
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  osTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4, textAlign: 'center', color: '#0F172A' },
  osAddress: { fontSize: 13, color: '#475569', textAlign: 'center', marginBottom: 12 },
  btnGps: {
    backgroundColor: '#0F172A',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnGpsText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  btnVoltar: {
    flex: 1,
    backgroundColor: '#64748B',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnVoltarText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  btnFinalizar: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 2,
  },
  btnFinalizarText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});