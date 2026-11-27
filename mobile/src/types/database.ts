export type UserRole = 'user' | 'admin'
export type ReservationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  created_at: string
}

export interface Resource {
  id: string
  name: string
  description: string
  location: string
  capacity: number
  active: boolean
  created_at: string
}

export interface Reservation {
  id: string
  resource_id: string
  user_id: string
  starts_at: string
  ends_at: string
  status: ReservationStatus
  notes: string
  created_at: string
  resource?: Resource
  profile?: Profile
}
