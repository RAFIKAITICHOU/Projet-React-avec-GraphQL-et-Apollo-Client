import { ApolloProvider } from '@apollo/client';
import { client } from './apollo/client';
import CompteList from './components/CompteList';
import CreateCompte from './components/CreateCompte';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import './App.css';

function App() {
  return (
    <ApolloProvider client={client}>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <header className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-800 tracking-tight">
              Gestion des Comptes et Transactions
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Application React + GraphQL &amp; Apollo Client — TP 16
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-6">
              <CreateCompte />
              <CompteList />
            </div>
            <div className="space-y-6">
              <TransactionForm />
              <TransactionList />
            </div>
          </div>
        </div>
      </div>
    </ApolloProvider>
  );
}

export default App;
