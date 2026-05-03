import { Facultad, Sala, Asignacion } from '../types';

export const initialFacultades: Facultad[] = [
  { id: 'FAC-ENG', nombre: 'Ingeniería y Ciencias Exactas', color: 'bg-emerald-500', textColor: 'text-emerald-700', borderColor: 'border-emerald-300', departamentos: ['Computación', 'Matemáticas', 'Física', 'Química', 'Mecánica'] },
  { id: 'FAC-MED', nombre: 'Medicina y Salud', color: 'bg-rose-500', textColor: 'text-rose-700', borderColor: 'border-rose-300', departamentos: ['Anatomía', 'Enfermería', 'Kinesiología', 'Nutrición'] },
  { id: 'FAC-ART', nombre: 'Artes y Humanidades', color: 'bg-amber-500', textColor: 'text-amber-700', borderColor: 'border-amber-300', departamentos: ['Música', 'Teatro', 'Artes Visuales', 'Filosofía'] },
  { id: 'FAC-LAW', nombre: 'Derecho y Ciencias Sociales', color: 'bg-indigo-500', textColor: 'text-indigo-700', borderColor: 'border-indigo-300', departamentos: ['Derecho Civil', 'Derecho Penal', 'Sociología'] },
  { id: 'FAC-BUS', nombre: 'Negocios y Economía', color: 'bg-blue-500', textColor: 'text-blue-700', borderColor: 'border-blue-300', departamentos: ['Contabilidad', 'Administración', 'Economía'] },
  { id: 'FAC-ARC', nombre: 'Arquitectura y Diseño', color: 'bg-teal-500', textColor: 'text-teal-700', borderColor: 'border-teal-300', departamentos: ['Diseño Gráfico', 'Urbanismo', 'Arquitectura'] },
  { id: 'FAC-EDU', nombre: 'Educación', color: 'bg-cyan-500', textColor: 'text-cyan-700', borderColor: 'border-cyan-300', departamentos: ['Pedagogía Básica', 'Educación Parvularia'] },
  { id: 'FAC-SCI', nombre: 'Ciencias Biológicas', color: 'bg-lime-500', textColor: 'text-lime-700', borderColor: 'border-lime-300', departamentos: ['Biología Marina', 'Microbiología', 'Genética'] },
  { id: 'FAC-COM', nombre: 'Comunicación y Periodismo', color: 'bg-fuchsia-500', textColor: 'text-fuchsia-700', borderColor: 'border-fuchsia-300', departamentos: ['Periodismo', 'Publicidad'] },
  { id: 'FAC-PSY', nombre: 'Psicología', color: 'bg-purple-500', textColor: 'text-purple-700', borderColor: 'border-purple-300', departamentos: ['Psicología Clínica', 'Psicología Educacional'] }
];

export const equipamientoOpciones = [
  'Proyector HD',
  'Aire Acondicionado',
  'Computadores Alumno',
  'Pizarra Inteligente',
  'Sistema de Sonido',
  'Microscopios',
  'Kit de Robótica',
  'Materiales de Arte'
];

export function generateInitialSalas(): Sala[] {
  const rooms: Sala[] = [];
  const edificios = ['Edificio Central', 'Torre de Innovación', 'Campus Sur', 'Pabellón A', 'Edificio de Laboratorios'];
  
  let idCounter = 1;
  initialFacultades.forEach((fac) => {
    const numRooms = 5 + Math.floor(Math.random() * 4);
    for (let i = 1; i <= numRooms; i++) {
      const edificio = edificios[Math.floor(Math.random() * edificios.length)];
      const piso = Math.floor(Math.random() * 4) + 1;
      const capacidad = 20 + Math.floor(Math.random() * 10) * 10;
      const accesible = Math.random() > 0.15;
      
      let tipo: Sala['tipo'] = 'Teórica';
      if (capacidad <= 30 && Math.random() > 0.4) {
        tipo = 'Taller';
      } else if (Math.random() > 0.6) {
        tipo = 'Práctica';
      }

      const equipamiento: string[] = ['Proyector HD'];
      if (tipo === 'Práctica') {
        if (fac.id === 'FAC-ENG' || fac.id === 'FAC-BUS') equipamiento.push('Computadores Alumno');
        if (fac.id === 'FAC-MED' || fac.id === 'FAC-SCI') equipamiento.push('Microscopios');
        equipamiento.push('Sistema de Sonido');
      } else if (tipo === 'Taller') {
        if (fac.id === 'FAC-ART') equipamiento.push('Materiales de Arte');
        if (fac.id === 'FAC-ARC') equipamiento.push('Pizarra Inteligente');
        equipamiento.push('Sistema de Sonido');
      } else {
        if (Math.random() > 0.5) equipamiento.push('Aire Acondicionado');
        if (Math.random() > 0.6) equipamiento.push('Pizarra Inteligente');
      }

      rooms.push({
        id: `SALA-${idCounter.toString().padStart(3, '0')}`,
        nombre: `Sala ${piso}${i.toString().padStart(2, '0')}`,
        facultadId: fac.id,
        edificio,
        piso,
        capacidad,
        equipamiento,
        accesible,
        tipo,
        activa: true,
        coordenadas: {
          x: (i * 12 + Math.random() * 10) % 90 + 5,
          y: (initialFacultades.indexOf(fac) * 8 + Math.random() * 10) % 85 + 5
        }
      });
      idCounter++;
    }
  });

  return rooms;
}

export const initialSalas = generateInitialSalas();

export const initialAsignaciones: Asignacion[] = [
  {
    id: 'ASIG-001',
    salaId: 'SALA-001',
    facultadId: 'FAC-ENG',
    departamento: 'Computación',
    nombreCurso: 'Estructuras de Datos',
    profesor: 'Dr. Alan Turing',
    estudiantes: 45,
    diaSemana: 'Lunes',
    horaInicio: '08:30',
    horaFin: '10:00',
    tipo: 'Teórica',
    aprobada: true
  },
  {
    id: 'ASIG-002',
    salaId: 'SALA-001',
    facultadId: 'FAC-ENG',
    departamento: 'Computación',
    nombreCurso: 'Sistemas Operativos',
    profesor: 'Dra. Grace Hopper',
    estudiantes: 42,
    diaSemana: 'Martes',
    horaInicio: '10:15',
    horaFin: '11:45',
    tipo: 'Práctica',
    aprobada: true
  },
  {
    id: 'ASIG-003',
    salaId: 'SALA-002',
    facultadId: 'FAC-ENG',
    departamento: 'Matemáticas',
    nombreCurso: 'Cálculo Avanzado II',
    profesor: 'Dr. Isaac Newton',
    estudiantes: 60,
    diaSemana: 'Lunes',
    horaInicio: '10:15',
    horaFin: '11:45',
    tipo: 'Teórica',
    aprobada: true
  },
  {
    id: 'ASIG-004',
    salaId: 'SALA-003',
    facultadId: 'FAC-ENG',
    departamento: 'Física',
    nombreCurso: 'Física Cuántica',
    profesor: 'Dr. Albert Einstein',
    estudiantes: 30,
    diaSemana: 'Miércoles',
    horaInicio: '12:00',
    horaFin: '13:30',
    tipo: 'Teórica',
    aprobada: true
  },
  {
    id: 'ASIG-005',
    salaId: 'SALA-007',
    facultadId: 'FAC-MED',
    departamento: 'Anatomía',
    nombreCurso: 'Fisiología Humana',
    profesor: 'Dra. Rosalind Franklin',
    estudiantes: 55,
    diaSemana: 'Martes',
    horaInicio: '08:30',
    horaFin: '10:00',
    tipo: 'Práctica',
    aprobada: false
  },
  {
    id: 'ASIG-006',
    salaId: 'SALA-001',
    facultadId: 'FAC-BUS',
    departamento: 'Economía',
    nombreCurso: 'Microeconomía I',
    profesor: 'Dr. Adam Smith',
    estudiantes: 50,
    diaSemana: 'Lunes',
    horaInicio: '08:30',
    horaFin: '10:00',
    tipo: 'Teórica',
    aprobada: false
  }
];
