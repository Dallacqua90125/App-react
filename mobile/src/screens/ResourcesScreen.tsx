import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Resource } from '../types/database'
import { colors } from '../theme'

export function ResourcesScreen() {
  const { user } = useAuth()
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Resource | null>(null)
  const [startsAt, setStartsAt] = useState('2026-11-17T10:00')
  const [endsAt, setEndsAt] = useState('2026-11-17T12:00')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('resources')
      .select('*')
      .eq('active', true)
      .order('name')
    if (err) setError(err.message)
    else setResources(data ?? [])
    setLoading(false)
  }, [])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function onReserve() {
    if (!selected || !user) return
    setSaving(true)
    setError('')
    setMessage('')
    const { error: err } = await supabase.from('reservations').insert({
      resource_id: selected.id,
      user_id: user.id,
      starts_at: new Date(startsAt).toISOString(),
      ends_at: new Date(endsAt).toISOString(),
      status: 'pending',
      notes: notes.trim(),
    })
    if (err) setError(err.message)
    else {
      setMessage('Reserva enviada para aprovação.')
      setSelected(null)
      setNotes('')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.accent} />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Recursos</Text>
      <Text style={styles.sub}>Toque em um item para solicitar reserva.</Text>
      {!!message && <Text style={styles.ok}>{message}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        data={resources}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => setSelected(item)}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.muted}>{item.description}</Text>
            <Text style={styles.meta}>
              {item.location} · capacidade {item.capacity}
            </Text>
          </Pressable>
        )}
      />

      <Modal visible={!!selected} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>Reservar — {selected?.name}</Text>
            <Text style={styles.label}>Início (AAAA-MM-DDTHH:mm)</Text>
            <TextInput style={styles.input} value={startsAt} onChangeText={setStartsAt} />
            <Text style={styles.label}>Fim (AAAA-MM-DDTHH:mm)</Text>
            <TextInput style={styles.input} value={endsAt} onChangeText={setEndsAt} />
            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, { minHeight: 70 }]}
              multiline
              value={notes}
              onChangeText={setNotes}
            />
            <View style={styles.row}>
              <Pressable style={styles.ghostBtn} onPress={() => setSelected(null)}>
                <Text>Fechar</Text>
              </Pressable>
              <Pressable style={styles.button} onPress={() => void onReserve()} disabled={saving}>
                <Text style={styles.buttonText}>{saving ? '...' : 'Solicitar'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 28, fontWeight: '700', color: colors.ink },
  sub: { color: colors.muted, marginBottom: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  muted: { color: colors.muted, marginTop: 4 },
  meta: { marginTop: 8, color: colors.ink },
  ok: { color: colors.ok, marginBottom: 8 },
  error: { color: colors.danger, marginBottom: 8 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    gap: 6,
  },
  label: { marginTop: 8, color: colors.ink },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  ghostBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
})
