import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION } from '../graphql/mutations';
import {
  GET_ALL_COMPTES,
  GET_ALL_TRANSACTIONS,
  GET_TOTAL_SOLDE,
  GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

const TransactionForm = () => {
  const [compteId, setCompteId] = useState('');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const [montant, setMontant] = useState('');
  const [feedback, setFeedback] = useState(null);

  const {
    data: comptesData,
    loading: comptesLoading,
    error: comptesError,
  } = useQuery(GET_ALL_COMPTES);

  const [addTransaction, { loading: submitting }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [
      { query: GET_ALL_TRANSACTIONS },
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
      { query: GET_TRANSACTION_STATS },
    ],
    awaitRefetchQueries: true,
  });

  const comptes = comptesData?.allComptes ?? [];
  const selectedCompte = comptes.find((c) => String(c.id) === String(compteId));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!compteId) {
      setFeedback({
        kind: 'error',
        message: 'Veuillez sélectionner un compte bancaire.',
      });
      return;
    }

    const parsedMontant = parseFloat(montant);
    if (Number.isNaN(parsedMontant) || parsedMontant <= 0) {
      setFeedback({
        kind: 'error',
        message: 'Veuillez saisir un montant strictement positif.',
      });
      return;
    }

    if (
      type === TypeTransaction.RETRAIT &&
      selectedCompte &&
      parsedMontant > Number(selectedCompte.solde)
    ) {
      setFeedback({
        kind: 'error',
        message: `Solde insuffisant : le compte #${selectedCompte.id} dispose de ${Number(selectedCompte.solde).toFixed(2)} €.`,
      });
      return;
    }

    try {
      const { data } = await addTransaction({
        variables: {
          transactionRequest: {
            compteId,
            type,
            montant: parsedMontant,
          },
        },
      });

      const updatedSolde = data?.addTransaction?.compte?.solde;
      setMontant('');
      setFeedback({
        kind: 'success',
        message: `${
          type === TypeTransaction.DEPOT ? 'Dépôt' : 'Retrait'
        } de ${parsedMontant.toFixed(2)} € enregistré sur le compte #${compteId}.${
          updatedSolde !== undefined
            ? ` Nouveau solde : ${Number(updatedSolde).toFixed(2)} €.`
            : ''
        }`,
      });
    } catch (error) {
      console.error("Erreur lors de l'ajout de la transaction :", error);
      setFeedback({
        kind: 'error',
        message:
          error?.message ||
          "Une erreur est survenue lors de l'enregistrement de la transaction.",
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-gray-800">
          Ajouter une Transaction
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Effectuez un dépôt ou un retrait sur un compte existant.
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

      {comptesError && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800"
        >
          Impossible de charger la liste des comptes : {comptesError.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="transaction-compte"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Compte concerné
          </label>
          <select
            id="transaction-compte"
            value={compteId}
            onChange={(e) => setCompteId(e.target.value)}
            required
            disabled={comptesLoading || comptes.length === 0}
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-gray-100 transition"
          >
            <option value="">
              {comptesLoading
                ? 'Chargement des comptes...'
                : comptes.length === 0
                  ? 'Aucun compte disponible'
                  : '-- Sélectionner un compte --'}
            </option>
            {comptes.map((compte) => (
              <option key={compte.id} value={compte.id}>
                Compte #{compte.id} ({compte.type}) — Solde :{' '}
                {Number(compte.solde).toFixed(2)} €
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-sm font-medium text-gray-700 mb-1.5">
            Type de transaction
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType(TypeTransaction.DEPOT)}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                type === TypeTransaction.DEPOT
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              + Dépôt
            </button>
            <button
              type="button"
              onClick={() => setType(TypeTransaction.RETRAIT)}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                type === TypeTransaction.RETRAIT
                  ? 'border-rose-500 bg-rose-50 text-rose-800 ring-2 ring-rose-500/20'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              − Retrait
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="transaction-montant"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Montant (€)
          </label>
          <input
            id="transaction-montant"
            type="number"
            step="0.01"
            min="0.01"
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
            required
            placeholder="Ex. 250.00"
            className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || comptes.length === 0}
          className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition ${
            type === TypeTransaction.DEPOT
              ? 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500'
              : 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500'
          }`}
        >
          {submitting
            ? 'Enregistrement...'
            : type === TypeTransaction.DEPOT
              ? 'Enregistrer le dépôt'
              : 'Enregistrer le retrait'}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
