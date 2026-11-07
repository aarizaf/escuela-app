import { create } from 'zustand';

/** Estado del menú lateral, compartido para abrirlo desde el ícono o deslizando la pantalla. */
export const useMenu = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
