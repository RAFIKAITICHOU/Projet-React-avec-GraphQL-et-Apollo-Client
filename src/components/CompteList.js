import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import {
  GET_ALL_COMPTES,
  GET_ALL_TRANSACTIONS,
  GET_TOTAL_SOLDE,
  GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { DELETE_COMPTE } from '../graphql/mutations';
import { TypeCompte } from '../graphql/types';

const formatCurrency = (value) => {
  const numeric = Number(value ?? 0);
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number.isNaN(numeric) ? 0 : numeric);
};

const formatDate = (rawDate) => {
  if (!rawDate) return '—';
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return String(rawDate);
};

const CompteList = () => {
  const [filterType, setFilterType] = useState('ALL');
  const [deleteError, setDeleteError] = useState(null);

  const { loading, error, data, refetch } = useQuery(GET_ALL_COMPTES);
  const { data: statsData, refetch: refetchStats } = useQuery(GET_TOTAL_SOLDE);

  const [deleteCompte, { loading: deleting }] = useMutation(DELETE_COMPTE, {
    refetchQueries: [
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
      { query: GET_ALL_TRANSACTIONS },
      { query: GET_TRANSACTION_STATS },
    ],
    awaitRefetchQueries: true,
  });

  const handleRefresh = () => {
    setDeleteError(null);
    refetch();
    refetchStats();
  };

  const handleDelete = async (id) => {
    setDeleteError(null);
    try {
      await deleteCompte({ variables: { id } });
    } catch (err) {
      console.error('Erreur lors de la suppression du compte :', err);
      setDeleteError(err?.message || 'Impossible de supprimer ce compte.');
    }
  };

  const comptes = data?.allComptes ?? [];
  const filteredComptes =
    filterType === 'ALL'
      ? comptes
      : comptes.filter((compte) => compte.type === filterType);

  const totalCount = statsData?.totalSolde?.count ?? comptes.length;
  const totalSum =
    statsData?.totalSolde?.sum ??
    comptes.reduce((acc, item) => acc + Number(item.solde || 0), 0);
  const totalAverage =
    statsData?.totalSolde?.average ??
    (comptes.length > 0 ? totalSum / comptes.length : 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Liste des Comptes</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Consultez et gérez l&apos;ensemble des comptes enregistrés.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          Actualiser
        </button>
      </div>

      {/* Résumé des soldes */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Comptes
          </p>
          <p className="text-lg font-bold text-gray-900 mt-0.5">{totalCount}</p>
        </div>
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
          <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">
            Solde total
          </p>
          <p className="text-lg font-bold text-blue-900 mt-0.5">
            {formatCurrency(totalSum)}
          </p>
        </div>
        <div className="rounded-lg bg-indigo-50 border border-indigo-100 p-3">
          <p className="text-xs font-medium text-indigo-600 uppercase tracking-wide">
            Moyenne
          </p>
          <p className="text-lg font-bold text-indigo-900 mt-0.5">
            {formatCurrency(totalAverage)}
          </p>
        </div>
      </div>

      {/* Filtres par type */}
      <div className="flex items-center gap-2 mb-4">
        {[
          { key: 'ALL', label: 'Tous' },
          { key: TypeCompte.COURANT, label: 'Courant' },
          { key: TypeCompte.EPARGNE, label: 'Épargne' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterType(tab.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
              filterType === tab.key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {deleteError && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
        >
          {deleteError}
        </div>
      )}

      {loading && (
        <div className="py-10 text-center text-gray-500">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mb-2" />
          <p className="text-sm">Chargement des comptes...</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">Erreur lors du chargement des comptes</p>
          <p className="mt-1 text-red-600">{error.message}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition"
          >
            Réessayer
          </button>
        </div>
      )}

      {!loading && !error && filteredComptes.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 py-10 px-4 text-center text-gray-500">
          <p className="text-sm font-medium text-gray-700">Aucun compte trouvé</p>
          <p className="text-xs mt-1">
            Créez un compte à l&apos;aide du formulaire ci-dessus pour commencer.
          </p>
        </div>
      )}

      {!loading && !error && filteredComptes.length > 0 && (
        <div className="space-y-3">
          {filteredComptes.map((compte) => {
            const isCourant = compte.type === TypeCompte.COURANT;
            return (
              <div
                key={compte.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 hover:border-blue-300 hover:bg-blue-50/30 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">
                      Compte #{compte.id}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isCourant
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isCourant ? 'Courant' : 'Épargne'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Créé le : {formatDate(compte.dateCreation)}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-gray-500">Solde</p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(compte.solde)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => handleDelete(compte.id)}
                    title="Supprimer ce compte"
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 transition"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CompteList;
