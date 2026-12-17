import React, { useEffect, useState } from 'react';
import { fetchHabitTips } from '../lib/relembreApi';
export default function CardDicas({
    habitos,
    habitoSelecionado,
    setHabitoSelecionado,
}) {
    const [ideiasAPI, setIdeiasAPI] = useState([]);
    const [isActive, setIsActive] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        let active = true;
        setIdeiasAPI([]);
        setErrorMessage('');
        const buscarIdeias = async () => {
            if (!habitoSelecionado) {
                setIsActive(false);
                return;
            }

            setIsActive(true);
            try {
                const tips = await fetchHabitTips(habitoSelecionado);
                if (active) setIdeiasAPI(tips);
            } catch (err) {
                console.error('Erro ao buscar ideias:', err);
                if (active) setErrorMessage('Não foi possível carregar as ideias. Tente novamente.');
            } finally {
                if (active) setIsActive(false);
            }
        };

        buscarIdeias();
        return () => {
            active = false;
        };
    }, [habitoSelecionado]);
    const titulo = habitos.find((h) => h.key === habitoSelecionado)?.title || 'Hábito';

    const ideias = ideiasAPI.length > 0
        ? ideiasAPI.map((item) => item.body || '')
        : [];

    return (
        <div  className="bg-white md:col-span-2 border border-indigo-100 rounded-2xl p-6 shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-indigo-600">
                    Ideias para: {titulo}
                </h2>
                <button
                    onClick={() => setHabitoSelecionado(null)}
                    className="text-sm text-gray-500 cursor-pointer hover:underline"
                >
                    Fechar
                </button>
            </div>

            {isActive && <p className="text-gray-500">Carregando ideias...</p>}
            {errorMessage && <p role="alert" className="text-red-700">{errorMessage}</p>}

            {!errorMessage && ideias.length > 0 ? (
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                    {ideiasAPI.map((item) => item.body).map((dica, i) => (
                        <li key={i}>{dica}</li>
                    ))}
                </ul>
            ) : (
                <>{isActive ? '' : <p className="text-gray-500">Nenhuma ideia disponível.</p>}</>
            )}
        </div>
    );
}
