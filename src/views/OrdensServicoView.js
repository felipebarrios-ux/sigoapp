import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { OrdemServicoController } from '../controllers/OrdemServicoController';

export function OrdensServicoView({ route, navigation }) {
  const { usuario } = route.params || {};
  const [ordens, setOrdens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisivel, setModalVisivel] = useState(false);
  const [osSelecionada, setOsSelecionada] = useState(null);

  // Estados para edição da descrição
  const [editando, setEditando] = useState(false);
  const [descricaoEditavel, setDescricaoEditavel] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Mantém uma referência sempre atualizada da lista para o check-up leve
  const ordensRef = useRef(ordens);
  useEffect(() => {
    ordensRef.current = ordens;
  }, [ordens]);

  // Carregamento inicial e check-up silencioso
  const carregarOrdens = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) {
        setLoading(true);
        const dados = await OrdemServicoController.obterOrdens();
        setOrdens(dados);
      } else {
        // Faz o check-up leve usando a referência atual sem efeitos colaterais no setState
        const novosDados = await OrdemServicoController.sincronizarSeNecessario(ordensRef.current);
        if (novosDados !== null) {
          setOrdens(novosDados); // Só atualiza a tela se realmente mudou!
        }
      }
    } catch (error) {
      if (!silencioso) {
        Alert.alert('Erro', 'Erro ao carregar lista de OS');
      }
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, []);

  // Atualização manual ao puxar a lista para baixo
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await carregarOrdens(true);
    setRefreshing(false);
  }, [carregarOrdens]);

  useEffect(() => {
    let intervalo = null;

    const iniciarMonitoramento = () => {
      carregarOrdens(false);
      // Verifica novas ordens silenciosamente a cada 20 segundos
      intervalo = setInterval(() => {
        carregarOrdens(true);
      }, 20000);
    };

    const pararMonitoramento = () => {
      if (intervalo) {
        clearInterval(intervalo);
        intervalo = null;
      }
    };

    const unsubscribeFocus = navigation.addListener('focus', iniciarMonitoramento);
    const unsubscribeBlur = navigation.addListener('blur', pararMonitoramento);

    return () => {
      pararMonitoramento();
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation, carregarOrdens]);

  const abrirDetalhes = (os) => {
    setOsSelecionada(os);
    setDescricaoEditavel(os.DescricaoProblema || os.Problema || '');
    setEditando(false);
    setModalVisivel(true);
  };

  const fecharModal = () => {
    setModalVisivel(false);
    setEditando(false);
  };

  const handleSalvarDescricao = async () => {
    if (!osSelecionada) return;
    const textoLimpo = descricaoEditavel.trim();

    if (!textoLimpo) {
      Alert.alert('Atenção', 'A descrição da ordem de serviço não pode ficar vazia.');
      return;
    }

    try {
      setSalvando(true);
      await OrdemServicoController.atualizarDescricao(osSelecionada.Id, textoLimpo);

      // Atualiza na hora o modal e a lista em tela
      const osAtualizada = { ...osSelecionada, DescricaoProblema: textoLimpo };
      setOsSelecionada(osAtualizada);
      setOrdens((prev) =>
        prev.map((item) => (item.Id === osSelecionada.Id ? osAtualizada : item))
      );

      setEditando(false);
      Alert.alert('Sucesso', 'Descrição atualizada com sucesso!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a nova descrição.');
    } finally {
      setSalvando(false);
    }
  };

  const irParaMapa = () => {
    fecharModal();
    navigation.navigate('Mapa', { os: osSelecionada });
  };

  const handleLogout = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.headerRow}>
        <View style={styles.userInfo}>
          <Text style={styles.welcomeLabel}>TÉCNICO RESPONSÁVEL</Text>
          <Text style={styles.welcomeName}>{usuario?.Nome || usuario?.Username || 'Técnico'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={ordens}
          keyExtractor={(item) => String(item.Id)}
          contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2563EB']}
              tintColor="#FFFFFF"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhuma ordem de serviço em aberto.</Text>
              <Text style={styles.emptySubText}>Puxe para baixo para atualizar.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => abrirDetalhes(item)} activeOpacity={0.8}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardId}>OS #{item.Id}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.cardStatus}>{item.Status || 'Em aberto'}</Text>
                </View>
              </View>

              <Text style={styles.clientName}>{item.NomeCliente || 'Cliente N/A'}</Text>
              <Text style={styles.cardText} numberOfLines={1}>
                Local: {item.EnderecoCliente || 'Endereço não cadastrado'}
              </Text>
              <Text style={styles.cardText}>Equipamento: {item.Equipamento || item.EquipamentoId}</Text>
              <Text style={styles.cardText} numberOfLines={2}>
                Problema: {item.DescricaoProblema || item.Problema}
              </Text>

              <View style={styles.verMaisBtn}>
                <Text style={styles.verMaisText}>Ver detalhes da ordem →</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal */}
      <Modal visible={modalVisivel} animationType="fade" transparent={true} onRequestClose={fecharModal}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {osSelecionada && (
                <>
                  <Text style={styles.modalTitle}>Ordem de Serviço #{osSelecionada.Id}</Text>

                  <View style={styles.modalBody}>
                    <Text style={styles.modalLabel}>CLIENTE</Text>
                    <Text style={styles.modalValue}>{osSelecionada.NomeCliente || 'N/A'}</Text>

                    <Text style={styles.modalLabel}>LOCAL DE ATENDIMENTO</Text>
                    <Text style={styles.modalValue}>
                      {osSelecionada.EnderecoCliente || 'Endereço não informado'}
                      {osSelecionada.CepCliente ? ` - CEP: ${osSelecionada.CepCliente}` : ''}
                    </Text>

                    {osSelecionada.TelefoneCliente ? (
                      <>
                        <Text style={styles.modalLabel}>TELEFONE</Text>
                        <Text style={styles.modalValue}>{osSelecionada.TelefoneCliente}</Text>
                      </>
                    ) : null}

                    <Text style={styles.modalLabel}>EQUIPAMENTO</Text>
                    <Text style={styles.modalValue}>{osSelecionada.Equipamento || osSelecionada.EquipamentoId}</Text>

                    <View style={styles.labelRow}>
                      <Text style={styles.modalLabel}>PROBLEMA RELATADO</Text>
                      {!editando && (
                        <TouchableOpacity onPress={() => setEditando(true)}>
                          <Text style={styles.editLink}>Editar</Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {editando ? (
                      <View style={styles.editContainer}>
                        <TextInput
                          style={styles.textInput}
                          value={descricaoEditavel}
                          onChangeText={setDescricaoEditavel}
                          multiline
                          numberOfLines={4}
                          placeholder="Descreva o problema ou adicione observações..."
                          textAlignVertical="top"
                        />
                        <View style={styles.editActionsRow}>
                          <TouchableOpacity
                            style={styles.cancelEditBtn}
                            onPress={() => {
                              setDescricaoEditavel(osSelecionada.DescricaoProblema || osSelecionada.Problema || '');
                              setEditando(false);
                            }}
                            disabled={salvando}
                          >
                            <Text style={styles.cancelEditText}>Cancelar</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.saveEditBtn}
                            onPress={handleSalvarDescricao}
                            disabled={salvando}
                          >
                            {salvando ? (
                              <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                              <Text style={styles.saveEditText}>Salvar</Text>
                            )}
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <Text style={styles.modalValue}>{osSelecionada.DescricaoProblema || osSelecionada.Problema}</Text>
                    )}

                    <Text style={styles.modalLabel}>STATUS</Text>
                    <Text style={styles.modalStatusValue}>{osSelecionada.Status || 'Em aberto'}</Text>
                  </View>

                  <TouchableOpacity style={styles.mapButton} onPress={irParaMapa}>
                    <Text style={styles.mapButtonText}>Ver Rota no Mapa</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.closeButton} onPress={fecharModal}>
                    <Text style={styles.closeButtonText}>Fechar</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#1E293B' },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20,
    backgroundColor: '#0F172A',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155'
  },
  userInfo: { flex: 1 },
  welcomeLabel: { fontSize: 10, color: '#94A3B8', fontWeight: 'bold', letterSpacing: 1 },
  welcomeName: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF', marginTop: 2 },
  logoutButton: { backgroundColor: '#EF4444', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  logoutText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#E2E8F0', fontSize: 16, fontWeight: 'bold' },
  emptySubText: { color: '#94A3B8', fontSize: 13, marginTop: 6 },
  card: { 
    backgroundColor: '#E2E8F0', 
    borderRadius: 12, 
    padding: 16, 
    marginBottom: 14, 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardId: { fontSize: 14, fontWeight: '900', color: '#2563EB' },
  statusBadge: { backgroundColor: '#DBEAFE', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  cardStatus: { fontSize: 11, fontWeight: 'bold', color: '#1E40AF' },
  clientName: { fontSize: 17, fontWeight: 'bold', color: '#0F172A', marginBottom: 6 },
  cardText: { fontSize: 14, color: '#475569', marginBottom: 4 },
  verMaisBtn: { marginTop: 12, alignItems: 'center', backgroundColor: '#CBD5E1', padding: 10, borderRadius: 8 },
  verMaisText: { color: '#1E293B', fontWeight: 'bold', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.75)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#E2E8F0', borderRadius: 16, padding: 22, elevation: 10, maxHeight: '90%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginBottom: 16, textAlign: 'center' },
  modalBody: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#CBD5E1' },
  modalLabel: { fontSize: 11, color: '#64748B', fontWeight: 'bold', marginTop: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  editLink: { fontSize: 12, color: '#2563EB', fontWeight: 'bold', paddingHorizontal: 4, paddingVertical: 2 },
  editContainer: { marginTop: 6 },
  textInput: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
    minHeight: 80,
  },
  editActionsRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 8 },
  cancelEditBtn: { backgroundColor: '#E2E8F0', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 6 },
  cancelEditText: { color: '#334155', fontWeight: 'bold', fontSize: 13 },
  saveEditBtn: { backgroundColor: '#2563EB', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, minWidth: 70, alignItems: 'center' },
  saveEditText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  modalValue: { fontSize: 15, fontWeight: '600', color: '#0F172A', marginTop: 2 },
  modalStatusValue: { fontSize: 15, fontWeight: 'bold', color: '#2563EB', marginTop: 2 },
  mapButton: { backgroundColor: '#2563EB', padding: 14, borderRadius: 8, alignItems: 'center', elevation: 2 },
  mapButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  closeButton: { marginTop: 12, padding: 10, alignItems: 'center' },
  closeButtonText: { color: '#475569', fontWeight: 'bold', fontSize: 14 },
});