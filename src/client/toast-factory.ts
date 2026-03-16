const alertify = require("alertify.js");

interface ToastFactory {
  delay: (delay: number) => ToastFactory;
  maxLogItems: (amount: number) => ToastFactory;
  log: (msg: string) => ToastFactory;
  logPosition: (positiion: string) => ToastFactory;
}

export const ToastFactory = <ToastFactory>alertify;
