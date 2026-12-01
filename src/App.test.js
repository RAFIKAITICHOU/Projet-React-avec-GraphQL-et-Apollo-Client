import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import CompteList from './components/CompteList';
import CreateCompte from './components/CreateCompte';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import {
  GET_ALL_COMPTES,
  GET_ALL_TRANSACTIONS,
  GET_TOTAL_SOLDE,
  GET_TRANSACTION_STATS,
} from './graphql/queries';
import { ADD_TRANSACTION, SAVE_COMPTE } from './graphql/mutations';

const sampleComptes = [
  {
    __typename: 'Compte',
    id: '1',
    solde: 2500,
    dateCreation: '2026-11-15',
    type: 'COURANT',
  },
  {
    __typename: 'Compte',
    id: '2',
    solde: 8400.5,
    dateCreation: '2026-11-20',
    type: 'EPARGNE',
  },
];

const sampleTransactions = [
  {
    __typename: 'Transaction',
    id: '10',
    type: 'DEPOT',
    montant: 500,
    date: '2026-11-22',
    compte: { __typename: 'Compte', id: '1', solde: 2500, type: 'COURANT' },
  },
  {
    __typename: 'Transaction',
    id: '11',
    type: 'RETRAIT',
    montant: 150,
    date: '2026-11-25',
    compte: { __typename: 'Compte', id: '1', solde: 2350, type: 'COURANT' },
  },
];

test('CompteList affiche les comptes et gère les filtres par type', async () => {
  const mocks = [
    {
      request: { query: GET_ALL_COMPTES },
      result: { data: { allComptes: sampleComptes } },
    },
    {
      request: { query: GET_TOTAL_SOLDE },
      result: {
        data: {
          totalSolde: {
            __typename: 'SoldeStats',
            count: 2,
            sum: 10900.5,
            average: 5450.25,
          },
        },
      },
    },
  ];

  render(
    <MockedProvider mocks={mocks}>
      <CompteList />
    </MockedProvider>
  );

  expect(await screen.findByText(/Compte #1/i)).toBeInTheDocument();
  expect(screen.getByText(/Compte #2/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Épargne' }));
  expect(screen.queryByText(/Compte #1/i)).not.toBeInTheDocument();
  expect(screen.getByText(/Compte #2/i)).toBeInTheDocument();
});

test('CreateCompte exécute la mutation SAVE_COMPTE et affiche un message de succès', async () => {
  const mocks = [
    {
      request: {
        query: SAVE_COMPTE,
        variables: { compte: { solde: 1500, type: 'EPARGNE' } },
      },
      result: {
        data: {
          saveCompte: {
            __typename: 'Compte',
            id: '99',
            solde: 1500,
            dateCreation: '2026-12-01',
            type: 'EPARGNE',
          },
        },
      },
    },
    {
      request: { query: GET_ALL_COMPTES },
      result: { data: { allComptes: sampleComptes } },
    },
    {
      request: { query: GET_TOTAL_SOLDE },
      result: {
        data: {
          totalSolde: {
            __typename: 'SoldeStats',
            count: 2,
            sum: 10900.5,
            average: 5450.25,
          },
        },
      },
    },
  ];

  render(
    <MockedProvider mocks={mocks}>
      <CreateCompte />
    </MockedProvider>
  );

  fireEvent.change(screen.getByLabelText(/Solde initial/i), {
    target: { value: '1500' },
  });
  fireEvent.change(screen.getByLabelText(/Type de compte/i), {
    target: { value: 'EPARGNE' },
  });
  fireEvent.click(screen.getByRole('button', { name: /Créer un compte/i }));

  expect(await screen.findByText(/Compte #99/i)).toBeInTheDocument();
});

test('TransactionForm valide et enregistre une transaction via ADD_TRANSACTION', async () => {
  const mocks = [
    {
      request: { query: GET_ALL_COMPTES },
      result: { data: { allComptes: sampleComptes } },
    },
    {
      request: {
        query: ADD_TRANSACTION,
        variables: {
          transactionRequest: {
            compteId: '1',
            type: 'DEPOT',
            montant: 300,
          },
        },
      },
      result: {
        data: {
          addTransaction: {
            __typename: 'Transaction',
            id: '55',
            type: 'DEPOT',
            montant: 300,
            date: '2026-12-01',
            compte: { __typename: 'Compte', id: '1', solde: 2800, type: 'COURANT' },
          },
        },
      },
    },
    {
      request: { query: GET_ALL_TRANSACTIONS },
      result: { data: { allTransactions: sampleTransactions } },
    },
    {
      request: { query: GET_ALL_COMPTES },
      result: { data: { allComptes: sampleComptes } },
    },
    {
      request: { query: GET_TOTAL_SOLDE },
      result: {
        data: {
          totalSolde: {
            __typename: 'SoldeStats',
            count: 2,
            sum: 11200.5,
            average: 5600.25,
          },
        },
      },
    },
    {
      request: { query: GET_TRANSACTION_STATS },
      result: {
        data: {
          transactionStats: {
            __typename: 'TransactionStats',
            count: 3,
            sumDepots: 800,
            sumRetraits: 150,
          },
        },
      },
    },
  ];

  render(
    <MockedProvider mocks={mocks}>
      <TransactionForm />
    </MockedProvider>
  );

  await waitFor(() => {
    expect(screen.getByText(/Compte #1 \(COURANT\)/i)).toBeInTheDocument();
  });

  fireEvent.change(screen.getByLabelText(/Compte concerné/i), {
    target: { value: '1' },
  });
  fireEvent.change(screen.getByLabelText(/Montant/i), {
    target: { value: '300' },
  });
  fireEvent.click(screen.getByRole('button', { name: /Enregistrer le dépôt/i }));

  expect(
    await screen.findByText(/Dépôt de 300\.00 € enregistré sur le compte #1/i)
  ).toBeInTheDocument();
});

test('TransactionList affiche l historique et gère les erreurs GraphQL', async () => {
  const successMocks = [
    {
      request: { query: GET_ALL_TRANSACTIONS },
      result: { data: { allTransactions: sampleTransactions } },
    },
    {
      request: { query: GET_TRANSACTION_STATS },
      result: {
        data: {
          transactionStats: {
            __typename: 'TransactionStats',
            count: 2,
            sumDepots: 500,
            sumRetraits: 150,
          },
        },
      },
    },
  ];

  const { unmount } = render(
    <MockedProvider mocks={successMocks}>
      <TransactionList />
    </MockedProvider>
  );

  expect(await screen.findByText(/Transaction #10/i)).toBeInTheDocument();
  expect(screen.getByText(/Transaction #11/i)).toBeInTheDocument();
  unmount();

  const errorMocks = [
    {
      request: { query: GET_ALL_TRANSACTIONS },
      error: new Error('Serveur GraphQL indisponible'),
    },
    {
      request: { query: GET_TRANSACTION_STATS },
      error: new Error('Serveur GraphQL indisponible'),
    },
  ];

  render(
    <MockedProvider mocks={errorMocks}>
      <TransactionList />
    </MockedProvider>
  );

  expect(
    await screen.findByText(/Serveur GraphQL indisponible/i)
  ).toBeInTheDocument();
});
