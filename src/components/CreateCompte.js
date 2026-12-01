import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeCompte } from '../graphql/types';

const CreateCompte = () => {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState(TypeCompte.COURANT);
  const [feedback, setFeedback] = useState(null);

  const [saveCompte, { loading }] = useMutation(SAVE_COMPTE, {
    refetchQueries: [{ query: GET_ALL_COMPTES }, { query: GET_TOTAL_SOLDE }],
    awaitRefetchQueries: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const parsedSolde = parseFloat(solde);
    if (Number.isNaN(parsedSolde) || parsedSolde < 0) {
      setFeedback({
        kind: 'error',
        message: 'Veuillez saisir un solde initial valide (supérieur ou égal à 0).',
      });
      return;
    }

    try {
      const { data } = await saveCompte({
        variables: {
          compte: {
            solde: parsedSolde,
            type,
          },
        },
      });

      setSolde('');
      setType(TypeCompte.COURANT);
      setFeedback({
        kind: 'success',
        message: `Compte #${data?.saveCompte?.id ?? ''} (${type}) créé avec succès avec un solde de ${parsedSolde.toFixed(2)} €.`,
      });
    } catch (error) {
      console.error('Erreur lors de la création du compte :', error);
      setFeedback({
        kind: 'error',
        message: error?.message || 'Une erreur est survenue lors de la création du compte.',
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-gray-800">Créer un Compte</h2>
        <p className="text-sm text-gray-500 mt-1">
          Ouvrez un nouveau compte bancaire courant ou épargne.
        </p>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`mb-4 rounded-lg px-4 py-3 text-sm border ${
            feedback.kind === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="compte-solde"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Solde initial (€)
          </label>
          <input
            id="compte-solde"
            type="number"
            step="0.01"
            min="0"
            value={solde}
            onChange={(e) => setSolde(e.target.value)}
            required
            placeholder="Ex. 1500.00"
            className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
          />
        </div>

        <div>
          <label
            htmlFor="compte-type"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Type de compte
          </label>
          <select
            id="compte-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
          >
            <option value={TypeCompte.COURANT}>Courant</option>
            <option value={TypeCompte.EPARGNE}>Épargne</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Création en cours...' : 'Créer un compte'}
        </button>
      </form>
    </div>
  );
};

export default CreateCompte;
