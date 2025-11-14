import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  StatusBar,
  Clipboard,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const AndroidAuthenticator = () => {
  const [accounts, setAccounts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAccount, setNewAccount] = useState({ name: '', secret: '' });
  const [copiedId, setCopiedId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);

  // Função para gerar TOTP
  const generateTOTP = (secret) => {
    const time = Math.floor(Date.now() / 1000);
    const timeStep = Math.floor(time / 30);
    const hash = secret + timeStep;
    let code = 0;
    for (let i = 0; i < hash.length; i++) {
      code = ((code << 5) - code) + hash.charCodeAt(i);
      code = code & code;
    }
    return Math.abs(code % 1000000).toString().padStart(6, '0');
  };

  const getTimeRemaining = () => {
    return 30 - (Math.floor(Date.now() / 1000) % 30);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining());
      setAccounts((prev) => [...prev]);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addAccount = () => {
    if (newAccount.name && newAccount.secret) {
      setAccounts([
        ...accounts,
        {
          id: Date.now(),
          name: newAccount.name,
          secret: newAccount.secret,
        },
      ]);
      setNewAccount({ name: '', secret: '' });
      setShowAddForm(false);
    } else {
      Alert.alert('Erro', 'Preencha todos os campos');
    }
  };

  // ✅ Função corrigida de remoção de conta
  const removeAccount = (id, name) => {
    Alert.alert(
      'Remover conta',
      Deseja remover "${name}"?,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            setAccounts(accounts.filter((acc) => acc.id !== id));
            Alert.alert('Sucesso', A conta "${name}" foi removida.);
          },
        },
      ]
    );
  };

  const copyCode = (code, id) => {
    Clipboard.setString(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const progress = (timeLeft / 30) * 100;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#064e3b" />

      <LinearGradient
        colors={['#064e3b', '#065f46', '#0f766e']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.iconContainer}>
              <Text style={styles.iconText}>🛡</Text>
            </View>
            <Text style={styles.headerTitle}>Android Autenticador</Text>
          </View>
          <View style={styles.timerBadge}>
            <Text style={styles.timerText}>{timeLeft}s</Text>
          </View>
        </View>

        {/* Lista de contas */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {accounts.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyIconText}>🛡</Text>
              </View>
              <Text style={styles.emptyTitle}>Nenhuma conta adicionada</Text>
              <Text style={styles.emptySubtitle}>
                Toque no botão + para adicionar sua primeira conta
              </Text>
            </View>
          )}

          {accounts.map((account) => {
            const code = generateTOTP(account.secret);
            return (
              <View key={account.id} style={styles.accountCard}>
                <View style={styles.accountHeader}>
                  <View style={styles.accountInfo}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {account.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.accountName}>{account.name}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => removeAccount(account.id, account.name)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteIcon}>🗑</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.codeContainer}>
                  <Text style={styles.code}>
                    {code.slice(0, 3)} {code.slice(3)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => copyCode(code, account.id)}
                    style={styles.copyButton}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.copyIcon}>
                      {copiedId === account.id ? '✓' : '📋'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressBar}>
                  <View
                    style={[styles.progressFill, { width: ${progress}% }]}
                  />
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Botão flutuante */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowAddForm(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>

        {/* Modal de adicionar */}
        <Modal
          visible={showAddForm}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddForm(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Nova Conta</Text>
                <TouchableOpacity onPress={() => setShowAddForm(false)}>
                  <Text style={styles.closeIcon}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nome da conta</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Google, GitHub, Facebook"
                  placeholderTextColor="rgba(52, 211, 153, 0.4)"
                  value={newAccount.name}
                  onChangeText={(text) =>
                    setNewAccount({ ...newAccount, name: text })
                  }
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Chave secreta</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Cole aqui a chave fornecida"
                  placeholderTextColor="rgba(52, 211, 153, 0.4)"
                  value={newAccount.secret}
                  onChangeText={(text) =>
                    setNewAccount({ ...newAccount, secret: text })
                  }
                />
              </View>

              <TouchableOpacity
                style={styles.addButton}
                onPress={addAccount}
                activeOpacity={0.8}
              >
                <Text style={styles.addButtonText}>Adicionar Conta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(52, 211, 153, 0.2)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: { fontSize: 20 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#34d399' },
  timerBadge: {
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  timerText: {
    color: 'rgba(52, 211, 153, 0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  accountCard: {
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.2)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 12,
  },
  accountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  accountInfo: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#34d399', fontSize: 18, fontWeight: 'bold' },
  accountName: { color: '#a7f3d0', fontSize: 16, fontWeight: '600' },
  deleteButton: { padding: 8 },
  deleteIcon: { fontSize: 20, opacity: 0.6 },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  code: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#a7f3d0',
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
  copyButton: {
    backgroundColor: 'rgba(52, 211, 153, 0.3)',
    padding: 16,
    borderRadius: 16,
  },
  copyIcon: { fontSize: 20 },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(6, 78, 59, 0.5)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#34d399',
    borderRadius: 3,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyIconText: { fontSize: 40, opacity: 0.5 },
  emptyTitle: {
    color: 'rgba(52, 211, 153, 0.8)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: 'rgba(52, 211, 153, 0.5)',
    fontSize: 14,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 64,
    height: 64,
    backgroundColor: '#10b981',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: { fontSize: 32, color: '#fff', fontWeight: '300' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#064e3b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#34d399' },
  closeIcon: { fontSize: 24, color: 'rgba(52, 211, 153, 0.7)' },
  inputContainer: { marginBottom: 16 },
  inputLabel: {
    color: 'rgba(52, 211, 153, 0.7)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
    borderRadius: 16,
    padding: 16,
    color: '#a7f3d0',
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#10b981',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default AndroidAuthenticator;
