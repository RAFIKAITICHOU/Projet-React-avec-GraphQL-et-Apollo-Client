const http = require('http');
const { buildSchema, graphql } = require('graphql');

const PORT = process.env.PORT || 8082;

const schema = buildSchema(`
  enum TypeCompte {
    COURANT
    EPARGNE
  }

  enum TypeTransaction {
    DEPOT
    RETRAIT
  }

  type Compte {
    id: ID!
    solde: Float!
    dateCreation: String!
    type: TypeCompte!
  }

  type Transaction {
    id: ID!
    type: TypeTransaction!
    montant: Float!
    date: String!
    compte: Compte!
  }

  type SoldeStats {
    count: Int!
    sum: Float!
    average: Float!
  }

  type TransactionStats {
    count: Int!
    sumDepots: Float!
    sumRetraits: Float!
  }

  input CompteRequest {
    solde: Float!
    type: TypeCompte!
  }

  input TransactionRequest {
    type: TypeTransaction!
    montant: Float!
    compteId: ID!
  }

  type Query {
    allComptes: [Compte!]!
    compteById(id: ID!): Compte
    totalSolde: SoldeStats!
    findCompteByType(type: TypeCompte!): [Compte!]!
    compteTransactions(id: ID!): [Transaction!]!
    allTransactions: [Transaction!]!
    transactionStats: TransactionStats!
  }

  type Mutation {
    saveCompte(compte: CompteRequest!): Compte!
    deleteCompte(id: ID!): Boolean!
    addTransaction(transactionRequest: TransactionRequest!): Transaction!
  }
`);

let nextCompteId = 4;
let nextTransactionId = 4;

const comptes = [
  { id: '1', solde: 2500.0, dateCreation: '2026-11-15', type: 'COURANT' },
  { id: '2', solde: 8400.5, dateCreation: '2026-11-20', type: 'EPARGNE' },
  { id: '3', solde: 1200.0, dateCreation: '2026-11-28', type: 'COURANT' },
];

const transactions = [
  { id: '1', type: 'DEPOT', montant: 1000.0, date: '2026-11-21', compteId: '1' },
  { id: '2', type: 'RETRAIT', montant: 250.0, date: '2026-11-25', compteId: '1' },
  { id: '3', type: 'DEPOT', montant: 1500.0, date: '2026-11-29', compteId: '2' },
];

const hydrateTransaction = (tx) => {
  const compte = comptes.find((c) => c.id === String(tx.compteId));
  return {
    id: tx.id,
    type: tx.type,
    montant: tx.montant,
    date: tx.date,
    compte: compte || {
      id: tx.compteId,
      solde: 0,
      dateCreation: tx.date,
      type: 'COURANT',
    },
  };
};

const rootValue = {
  allComptes: () => comptes,

  compteById: ({ id }) => comptes.find((c) => c.id === String(id)) || null,

  totalSolde: () => {
    const count = comptes.length;
    const sum = comptes.reduce((acc, c) => acc + c.solde, 0);
    return {
      count,
      sum,
      average: count > 0 ? sum / count : 0,
    };
  },

  findCompteByType: ({ type }) => comptes.filter((c) => c.type === type),

  compteTransactions: ({ id }) =>
    transactions
      .filter((tx) => tx.compteId === String(id))
      .map(hydrateTransaction),

  allTransactions: () => [...transactions].reverse().map(hydrateTransaction),

  transactionStats: () => {
    const count = transactions.length;
    const sumDepots = transactions
      .filter((tx) => tx.type === 'DEPOT')
      .reduce((acc, tx) => acc + tx.montant, 0);
    const sumRetraits = transactions
      .filter((tx) => tx.type === 'RETRAIT')
      .reduce((acc, tx) => acc + tx.montant, 0);
    return { count, sumDepots, sumRetraits };
  },

  saveCompte: ({ compte }) => {
    const created = {
      id: String(nextCompteId++),
      solde: Number(compte.solde),
      dateCreation: new Date().toISOString().split('T')[0],
      type: compte.type,
    };
    comptes.push(created);
    return created;
  },

  deleteCompte: ({ id }) => {
    const idx = comptes.findIndex((c) => c.id === String(id));
    if (idx === -1) return false;
    comptes.splice(idx, 1);
    for (let i = transactions.length - 1; i >= 0; i -= 1) {
      if (transactions[i].compteId === String(id)) {
        transactions.splice(i, 1);
      }
    }
    return true;
  },

  addTransaction: ({ transactionRequest }) => {
    const { type, montant, compteId } = transactionRequest;
    const compte = comptes.find((c) => c.id === String(compteId));
    if (!compte) {
      throw new Error(`Compte #${compteId} introuvable.`);
    }
    if (montant <= 0) {
      throw new Error('Le montant doit être strictement positif.');
    }
    if (type === 'RETRAIT' && compte.solde < montant) {
      throw new Error('Solde insuffisant pour effectuer ce retrait.');
    }

    compte.solde =
      type === 'DEPOT'
        ? Number((compte.solde + montant).toFixed(2))
        : Number((compte.solde - montant).toFixed(2));

    const created = {
      id: String(nextTransactionId++),
      type,
      montant: Number(montant),
      date: new Date().toISOString().split('T')[0],
      compteId: compte.id,
    };
    transactions.push(created);
    return hydrateTransaction(created);
  },
};

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/graphql' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const { query, variables, operationName } = JSON.parse(body || '{}');
        const result = await graphql({
          schema,
          source: query,
          rootValue,
          variableValues: variables,
          operationName,
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ errors: [{ message: err.message }] }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint GraphQL disponible sur POST /graphql' }));
});

server.listen(PORT, () => {
  console.log(`Serveur GraphQL local prêt sur http://localhost:${PORT}/graphql`);
});
