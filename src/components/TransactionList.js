import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  GET_ALL_TRANSACTIONS,
  GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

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

const TransactionList = () => {
  const [filterType, setFilterType] = useState('ALL');

  const { loading, error, data, refetch } = useQuery(GET_ALL_TRANSACTIONS);
  const { data: statsData, refetch: refetchStats } = useQuery(
    GET_TRANSACTION_STATS
  );

  const handleRefresh = () => {
    refetch();
    refetchStats();
  };

  const transactions = data?.allTransactions ?? [];
  const filteredTransactions =
    filterType === 'ALL'
      ? transactions
      : transactions.filter((tx) => tx.type === filterType);

  const txCount = statsData?.transactionStats?.count ?? transactions.length;
  const sumDepots =
    statsData?.transactionStats?.sumDepots ??
    transactions
      .filter((tx) => tx.type === TypeTransaction.DEPOT)
      .reduce((acc, tx) => acc + Number(tx.montant || 0), 0);
  const sumRetraits =
    statsData?.transactionStats?.sumRetraits ??
    transactions
      .filter((tx) => tx.type === TypeTransaction.RETRAIT)
      .reduce((acc, tx) => acc + Number(tx.montant || 0), 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Historique des Transactions
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Suivi détaillé des dépôts et retraits effectués.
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

      {/* Statistiques des transactions */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Total
          </p>
          <p className="text-lg font-bold text-gray-900 mt-0.5">{txCount}</p>
        </div>
        <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-3">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
            Dépôts
          </p>
          <p className="text-lg font-bold text-emerald-800 mt-0.5">
            {formatCurrency(sumDepots)}
          </p>
        </div>
        <div className="rounded-lg bg-rose-50 border border-rose-100 p-3">
          <p className="text-xs font-medium text-rose-600 uppercase tracking-wide">
            Retraits
          </p>
          <p className="text-lg font-bold text-rose-800 mt-0.5">
            {formatCurrency(sumRetraits)}
          </p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex items-center gap-2 mb-4">
        {[
          { key: 'ALL', label: 'Toutes' },
          { key: TypeTransaction.DEPOT, label: 'Dépôts' },
          { key: TypeTransaction.RETRAIT, label: 'Retraits' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterType(tab.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
              filterType === tab.key
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="py-10 text-center text-gray-500">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-gray-700 border-t-transparent mb-2" />
          <p className="text-sm">Chargement des transactions...</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">
            Erreur lors du chargement des transactions
          </p>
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

      {!loading && !error && filteredTransactions.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 py-10 px-4 text-center text-gray-500">
          <p className="text-sm font-medium text-gray-700">
            Aucune transaction enregistrée
          </p>
          <p className="text-xs mt-1">
            Ajoutez un dépôt ou un retrait depuis le formulaire ci-dessus.
          </p>
        </div>
      )}

      {!loading && !error && filteredTransactions.length > 0 && (
        <div className="space-y-3">
          {filteredTransactions.map((tx) => {
            const isDepot = tx.type === TypeTransaction.DEPOT;
            return (
              <div
                key={tx.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isDepot
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isDepot ? 'Dépôt' : 'Retrait'}
                    </span>
                    <span className="text-xs font-medium text-gray-500">
                      Transaction #{tx.id}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">
                      {formatDate(tx.date)}
                    </span>
                  </div>

                  {tx.compte && (
                    <p className="text-xs text-gray-600">
                      Compte{' '}
                      <span className="font-semibold text-gray-800">
                        #{tx.compte.id}
                      </span>{' '}
                      ({tx.compte.type}) — Solde actuel :{' '}
                      <span className="font-medium text-gray-800">
                        {formatCurrency(tx.compte.solde)}
                      </span>
                    </p>
                  )}
                </div>

                <div className="text-left sm:text-right">
                  <p
                    className={`text-lg font-bold ${
                      isDepot ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isDepot ? '+' : '−'}
                    {formatCurrency(tx.montant)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TransactionList;
