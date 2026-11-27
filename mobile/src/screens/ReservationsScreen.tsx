import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Reservation } from '../types/database'
import { colors } from '../theme'

const statusLabel: Record<string, string> = {
  pending: 'Pendente',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
  cancelled: 'Cancelada',
}

export function ReservationsScreen() {
  const { user } = useAuth()
  const [items, setItems] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error: err } = await supabase
      .from('reservations')
      .select('*, resource:resources(*)')
      .eq('user_id', user.id)
      .order('starts_at', { ascending: false })
    if (err) setError(err.message)
    else setItems((data as Reservation[]) ?? [])
    setLoading(false)
  }, [user])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function cancelReservation(id: string) {
    const { error: err } = await supabase
      .from('reservations')
      .update({ status: 'cancelled' })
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
    <View style={styles.container}>
      <Text style={styles.heading}>Minhas reservas</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.muted}>Nenhuma reserva ainda.</Text>}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.resource?.name ?? 'Recurso'}</Text>
            <Text style={styles.muted}>
              {new Date(item.starts_at).toLocaleString('pt-BR')} →{' '}
              {new Date(item.ends_at).toLocaleString('pt-BR')}
            </Text>
            <Text
              style={[
                styles.badge,
                item.status === 'pending' && styles.status_pending,
                item.status === 'approved' && styles.status_approved,
                item.status === 'rejected' && styles.status_rejected,
                item.status === 'cancelled' && styles.status_cancelled,
              ]}
            >
              {statusLabel[item.status]}
            </Text>
            {(item.status === 'pending' || item.status === 'approved') && (
              <Pressable
                style={styles.dangerBtn}
                onPress={() => void cancelReservation(item.id)}
              >
                <Text style={styles.dangerText}>Cancelar</Text>
              </Pressable>
            )}
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 28, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.ink },
  muted: { color: colors.muted },
  error: { color: colors.danger, marginBottom: 8 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    fontWeight: '700',
    fontSize: 12,
  },
  status_pending: { backgroundColor: colors.pendingBg, color: colors.pendingText },
  status_approved: { backgroundColor: colors.okBg, color: colors.ok },
  status_rejected: { backgroundColor: colors.dangerBg, color: colors.danger },
  status_cancelled: { backgroundColor: colors.dangerBg, color: colors.danger },
  dangerBtn: {
    marginTop: 6,
    backgroundColor: colors.dangerBg,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  dangerText: { color: colors.danger, fontWeight: '700' },
})
