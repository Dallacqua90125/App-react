import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { supabase } from '../lib/supabase'
import type { Reservation, Resource } from '../types/database'
import { colors } from '../theme'

export function AdminScreen() {
  const [pending, setPending] = useState<Reservation[]>([])
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [capacity, setCapacity] = useState('10')

  const load = useCallback(async () => {
    setLoading(true)
    const [resRes, pendRes] = await Promise.all([
      supabase.from('resources').select('*').order('name'),
      supabase
        .from('reservations')
        .select('*, resource:resources(*), profile:profiles(*)')
        .eq('status', 'pending')
        .order('created_at'),
    ])
    if (resRes.error) setError(resRes.error.message)
    else setResources(resRes.data ?? [])
    if (pendRes.error) setError(pendRes.error.message)
    else setPending((pendRes.data as Reservation[]) ?? [])
    setLoading(false)
  }, [])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function setStatus(id: string, status: 'approved' | 'rejected') {
    const { error: err } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', id)
    if (err) setError(err.message)
    else {
      setMessage(status === 'approved' ? 'Reserva aprovada.' : 'Reserva rejeitada.')
      void load()
    }
  }

  async function createResource() {
    const { error: err } = await supabase.from('resources').insert({
      name: name.trim(),
      description: description.trim(),
      location: location.trim(),
      capacity: Number(capacity) || 1,
      active: true,
    })
    if (err) setError(err.message)
    else {
      setMessage('Recurso criado.')
      setName('')
      setDescription('')
      setLocation('')
      setCapacity('10')
      void load()
    }
  }

  async function toggleResource(id: string, active: boolean) {
    const { error: err } = await supabase
      .from('resources')
      .update({ active: !active })
      .eq('id', id)
    if (err) setError(err.message)
    else void load()
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.accent} />
      </View>
    )
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
      data={pending}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Text style={styles.heading}>Admin</Text>
          {!!message && <Text style={styles.ok}>{message}</Text>}
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.section}>Aprovações pendentes</Text>
          {pending.length === 0 && (
            <Text style={styles.muted}>Nenhuma reserva pendente.</Text>
          )}
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.resource?.name}</Text>
          <Text style={styles.muted}>
            {item.profile?.full_name ?? 'Usuário'} ·{' '}
            {new Date(item.starts_at).toLocaleString('pt-BR')}
          </Text>
          {!!item.notes && <Text style={styles.muted}>{item.notes}</Text>}
          <View style={styles.row}>
            <Pressable style={styles.dangerBtn} onPress={() => void setStatus(item.id, 'rejected')}>
              <Text style={styles.dangerText}>Rejeitar</Text>
            </Pressable>
            <Pressable style={styles.button} onPress={() => void setStatus(item.id, 'approved')}>
              <Text style={styles.buttonText}>Aprovar</Text>
            </Pressable>
          </View>
        </View>
      )}
      ListFooterComponent={
        <View style={{ gap: 10, marginTop: 12 }}>
          <Text style={styles.section}>Novo recurso</Text>
          <TextInputLabeled label="Nome" value={name} onChangeText={setName} />
          <TextInputLabeled
            label="Descrição"
            value={description}
            onChangeText={setDescription}
          />
          <TextInputLabeled
            label="Local"
            value={location}
            onChangeText={setLocation}
          />
          <TextInputLabeled
            label="Capacidade"
            value={capacity}
            onChangeText={setCapacity}
            keyboardType="numeric"
          />
          <Pressable style={styles.button} onPress={() => void createResource()}>
            <Text style={styles.buttonText}>Adicionar recurso</Text>
          </Pressable>

          <Text style={styles.section}>Recursos cadastrados</Text>
          {resources.map((r) => (
            <View key={r.id} style={styles.card}>
              <Text style={styles.title}>
                {r.name} ({r.active ? 'ativo' : 'inativo'})
              </Text>
              <Text style={styles.muted}>
                {r.location} · capacidade {r.capacity}
              </Text>
              <Pressable
                style={styles.ghostBtn}
                onPress={() => void toggleResource(r.id, r.active)}
              >
                <Text>{r.active ? 'Desativar' : 'Reativar'}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      }
    />
  )
}

function TextInputLabeled({
  label,
  value,
  onChangeText,
  keyboardType,
}: {
  label: string
  value: string
  onChangeText: (v: string) => void
  keyboardType?: 'default' | 'numeric'
}) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 28, fontWeight: '700', color: colors.ink },
  section: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 8 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink },
  muted: { color: colors.muted },
  ok: { color: colors.ok },
  error: { color: colors.danger },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    flex: 1,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  dangerBtn: {
    backgroundColor: colors.dangerBg,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    flex: 1,
  },
  dangerText: { color: colors.danger, fontWeight: '700' },
  ghostBtn: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  label: { color: colors.ink, marginBottom: 4 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
})
