import { useState, useEffect } from 'react';
import CardDicas from '../components/CardDicas';
import agua from './../assets/images/agua.png';
import pausa from './../assets/images/pausa.png';
import alongamento from './../assets/images/alongamento.png';
import respiracao from './../assets/images/respiracao.png';
import postura from './../assets/images/postura.png';
import andando from './../assets/images/andando.png';
import salada from './../assets/images/salada.png';
import SwiperDicas from '../components/SwiperDicas';
import clsx from 'clsx';
import { fetchWaterGoal } from '../lib/relembreApi';

const dicasSaude = [
  'Beba água regularmente durante o expediente.',
  'Faça uma pausa ativa a cada 60 minutos.',
  'Descanse seus olhos por 20 segundos olhando à distância.',
  'Alimente-se com frutas ou castanhas entre as tarefas.',
  'Reserve 5 minutos para desconectar-se mentalmente.'
];

const habitos = [
  { key: 'pausa', title: 'Pausa Ativa', img: pausa },
  { key: 'alongamento', title: 'Alongamento', img: alongamento },
  { key: 'respiracao', title: 'Respiração', img: respiracao },
  { key: 'postura', title: 'Postura', img: postura },
  { key: 'desconectar', title: 'Desconectar', img: andando },
  { key: 'alimentacao', title: 'Alimentação', img: salada }
];


const PageHome = ({ user, focusSession }) => {
  const [metaAgua, setMetaAgua] = useState(0);
  const [erroMetaAgua, setErroMetaAgua] = useState('');
  const [dicaIndex, setDicaIndex] = useState(0);
  const [habitoSelecionado, setHabitoSelecionado] = useState(null);
  const [durationChoice, setDurationChoice] = useState('50');
  const [customMinutes, setCustomMinutes] = useState('60');

  const durationMinutes = durationChoice === 'custom'
    ? Number(customMinutes)
    : Number(durationChoice);
  const validDuration = Number.isSafeInteger(durationMinutes) && durationMinutes > 0;
  const remainingSeconds = Math.ceil(focusSession.remainingMs / 1000);
  const formattedRemaining = [
    Math.floor(remainingSeconds / 3600),
    Math.floor((remainingSeconds % 3600) / 60),
    remainingSeconds % 60,
  ].map((part) => String(part).padStart(2, '0')).join(':');


  useEffect(() => {
    const buscarMetaAgua = async () => {
      try {
        const goal = await fetchWaterGoal(user.id);
        setMetaAgua(goal ?? 0);
      } catch (err) {
        console.error('Erro ao buscar meta de água:', err);
        setErroMetaAgua('Não foi possível carregar sua meta de água.');
      }
    };

    buscarMetaAgua();

    const interval = setInterval(() => {
      setDicaIndex((prev) => (prev + 1) % dicasSaude.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [user.id]);

  return (
    <div className="p-8 bg-gray-50 min-h-screen space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Olá, <span className="text-indigo-600">{user?.email || user?.username}</span>
        </h1>
        <p className="text-gray-500">Vamos cuidar da sua saúde hoje?</p>
      </div>

      <section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-indigo-700">Sessão de foco</h2>
        <p className="mt-1 text-gray-600">
          Inicie um bloco de trabalho ou estudo e receba um lembrete saudável ao terminar.
        </p>

        {focusSession.session ? (
          <div className="mt-5">
            <p className="text-sm text-gray-600">
              Bloco de {focusSession.session.durationMinutes} minutos em andamento
            </p>
            <p
              aria-live="polite"
              className="my-3 font-mono text-5xl font-bold text-indigo-700"
              role="timer"
            >
              {formattedRemaining}
            </p>
            <button
              className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
              onClick={focusSession.stopSession}
              type="button"
            >
              Encerrar sessão
            </button>
          </div>
        ) : (
          <div className="mt-5">
            <div className="flex flex-wrap gap-2">
              {[
                { value: '50', label: '50 minutos' },
                { value: '90', label: '90 minutos' },
                { value: 'custom', label: 'Tempo livre' },
              ].map((choice) => (
                <button
                  aria-pressed={durationChoice === choice.value}
                  className={`rounded border px-4 py-2 ${
                    durationChoice === choice.value
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-300 text-gray-700'
                  }`}
                  key={choice.value}
                  onClick={() => setDurationChoice(choice.value)}
                  type="button"
                >
                  {choice.label}
                </button>
              ))}
            </div>

            {durationChoice === 'custom' && (
              <label className="mt-4 block max-w-xs text-sm font-medium text-gray-700">
                Duração em minutos
                <input
                  className="mt-1 block w-full rounded border border-gray-300 p-2"
                  min="1"
                  onChange={(event) => setCustomMinutes(event.target.value)}
                  required
                  type="number"
                  value={customMinutes}
                />
              </label>
            )}

            <button
              className="mt-4 rounded bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              disabled={!validDuration}
              onClick={() => focusSession.startSession(durationMinutes)}
              type="button"
            >
              Iniciar sessão
            </button>
          </div>
        )}

        {focusSession.notificationPermission === 'denied' && (
          <p className="mt-3 text-sm text-amber-700">
            Notificações bloqueadas no navegador. A conclusão também aparecerá nesta página.
          </p>
        )}
        {focusSession.notificationPermission === 'unsupported' && (
          <p className="mt-3 text-sm text-amber-700">
            Este navegador não oferece notificações; o aviso será mostrado nesta página.
          </p>
        )}
        {focusSession.error && (
          <p className="mt-3 text-sm text-red-700" role="alert">{focusSession.error}</p>
        )}
        {focusSession.completionMessage && (
          <div className="mt-5 rounded-lg bg-green-50 p-4" role="status">
            <h3 className="font-semibold text-green-800">{focusSession.completionMessage.title}</h3>
            <p className="mt-1 text-green-700">{focusSession.completionMessage.body}</p>
            <button
              className="mt-3 text-sm font-medium text-green-800 underline"
              onClick={focusSession.dismissCompletion}
              type="button"
            >
              Dispensar
            </button>
          </div>
        )}
        <p className="mt-4 text-xs text-gray-500">
          Mantenha o app aberto durante a sessão. O tempo fica salvo neste navegador, mas não há
          garantia de notificação se a aba ou o navegador forem fechados.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 flex items-center gap-4">
          <img src={agua} alt="Ícone de água" className='w-16 h-16' />
          <div>
            <p className="text-sm text-blue-700 font-medium">Meta diária</p>
            <p className="text-2xl font-bold text-blue-800">
              {erroMetaAgua || `${metaAgua} ml`}
            </p>
          </div>
        </div>

        <SwiperDicas
          dicasSaude={dicasSaude}
          setDicaIndex={setDicaIndex}
          dicaIndex={dicaIndex}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {habitos.map((card) => (
          <button
            key={card.key}
            onClick={() => setHabitoSelecionado(card.key)}
            className={clsx( "bg-white p-6 rounded-2xl cursor-pointer border shadow hover:shadow-md transition text-center", { 'border-indigo-500': habitoSelecionado === card.key, 'border-gray-200': habitoSelecionado !== card.key })}
          >
            <img src={card.img} alt={card.title} className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700">{card.title}</h3>
          </button>
        ))}
      </div>

      {habitoSelecionado && (
        <CardDicas
          habitos={habitos}
          habitoSelecionado={habitoSelecionado}
          setHabitoSelecionado={setHabitoSelecionado}
        />
      )}
    </div>
  );
};

export default PageHome;
