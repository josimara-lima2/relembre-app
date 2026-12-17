import { ToastContainer, toast } from 'react-toastify';
import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion"
import { withRotate, withHover, withRandomColor } from "../components/Teste.tsx"
import { fetchWaterGoal, saveWaterGoal } from '../lib/relembreApi';

export default function MetaAgua({ user }) {
  const [metaAgua, setMetaAgua] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetchWaterGoal(user.id)
      .then((goal) => {
        if (active) setMetaAgua(goal ?? '');
      })
      .catch((err) => {
        console.error('Erro ao buscar meta de água:', err);
        toast.error('Não foi possível carregar sua meta de água.', { position: 'top-right' });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  const salvarMetaAgua = async (novaMeta) => {
    const goalMl = Number(novaMeta);
    if (!Number.isInteger(goalMl) || goalMl <= 0) {
      toast.error('Informe uma meta em mililitros maior que zero.', { position: 'top-right' });
      return;
    }

    try {
      setIsLoading(true);
      const savedGoal = await saveWaterGoal(user.id, goalMl);
      setMetaAgua(savedGoal);
      toast('Meta de água salva com sucesso!', { position: 'top-right' });
    } catch (err) {
      console.error('Erro ao salvar meta:', err);
      toast.error('Erro ao salvar meta de água.', { position: 'top-right' });
    } finally {
      setIsLoading(false);
    }
  };


const Box = motion.div

const FancyBox = withRandomColor(withHover(withRotate(Box)))


  return (
    <div className="flex flex-col min-h-screen p-4">
      <h1 className="text-2xl font-semibold mb-4">Consumo de Água</h1>
      <p className="mb-2 text-gray-600">Defina sua meta diária de consumo de água (ml):</p>

      <input
        type="number"
        placeholder="Ex: 2000 ml"
        className="border border-gray-300 outline-none p-2 rounded w-48"
        value={metaAgua}
        min="1"
        step="1"
        disabled={isLoading}
        onChange={(e) => setMetaAgua(e.target.value)}
      />

      <button
        disabled={isLoading}
        className={`mt-4 px-6 py-2 ${isLoading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'} max-w-min text-white font-semibold rounded shadow transition-colors duration-200`}
        onClick={() => salvarMetaAgua(metaAgua)}
      >
        Salvar
      </button>
      <FancyBox style={{ width: 100, height: 100 }} />
      <ToastContainer />
    </div>
  );
}
