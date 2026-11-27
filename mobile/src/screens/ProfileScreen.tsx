import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { colors } from '../theme'

export function ProfileScreen() {
  const { user, profile, isAdmin, refreshProfile, signOut } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setFullName(profile?.full_name ?? '')
  }, [profile?.full_name])

  async function onSave() {
    if (!user) return
    setError('')
    setMessage('')
    const { error: err } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', user.id)
    if (err) setError(err.message)
    else {
      await refreshProfile()
      setMessage('Perfil atualizado.')
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Perfil</Text>
      <Text style={styles.label}>E-mail</Text>
      <TextInput style={styles.input} value={user?.email ?? ''} editable={false} />
      <Text style={styles.label}>Nome completo</Text>
      <TextInput style={styles.input} value={fullName} onChangeText={setFullName} />
      <Text style={styles.label}>Papel</Text>
      <TextInput
        style={styles.input}
        value={isAdmin ? 'Administrador' : 'Usuário'}
        editable={false}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!message && <Text style={styles.ok}>{message}</Text>}
      <Pressable style={styles.button} onPress={() => void onSave()}>
        <Text style={styles.buttonText}>Salvar</Text>
      </Pressable>
      <Pressable style={styles.ghostBtn} onPress={() => void signOut()}>
        <Text>Sair</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  heading: { fontSize: 28, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  label: { color: colors.ink, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  ghostBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  error: { color: colors.danger, marginTop: 8 },
  ok: { color: colors.ok, marginTop: 8 },
})
