export interface Facultad {
  id: string;
  nombre: string;
  color: string; // TailWind color class e.g., 'bg-blue-500 text-white'
  textColor: string;
  borderColor: string;
  departamentos: string[];
}

export type TipoSala = 'Teórica' | 'Práctica' | 'Taller';

export interface Sala {
  id: string;
  nombre: string;
  facultadId: string;
  edificio: string;
  piso: number;
  capacidad: number;
  equipamiento: string[];
  accesible: boolean;
  tipo: TipoSala;
  activa: boolean;
  coordenadas?: { x: number; y: number }; // For visual campus layout
}

export type DiaSemana = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado';

export interface Asignacion {
  id: string;
  salaId: string;
  facultadId: string;
  departamento: string;
  nombreCurso: string;
  profesor: string;
  estudiantes: number;
  diaSemana: DiaSemana;
  horaInicio: string; // e.g., "08:30"
  horaFin: string; // e.g., "10:00"
  tipo: TipoSala;
  aprobada: boolean; // if false, it's a request awaiting approval
}

export interface Conflicto {
  id: string;
  tipo: 'superposicion' | 'capacidad' | 'equipamiento' | 'accesibilidad';
  salaId: string;
  asignaciones: string[]; // IDs of conflicted assignments
  descripcion: string;
  resuelto: boolean;
}
