/**
 * Définitions des types/interfaces JSDoc correspondant au schéma GraphQL
 * (équivalent JavaScript compatible Create React App des interfaces TypeScript du TP).
 */

/**
 * @typedef {'COURANT' | 'EPARGNE'} TypeCompteValue
 */

/**
 * @typedef {'DEPOT' | 'RETRAIT'} TypeTransactionValue
 */

/**
 * Interface pour un compte
 * @typedef {Object} Compte
 * @property {string} id
 * @property {number} solde
 * @property {string} dateCreation
 * @property {TypeCompteValue} type
 */

/**
 * Interface pour une transaction
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {TypeTransactionValue} type
 * @property {number} montant
 * @property {string} date
 * @property {Compte} compte
 */

/**
 * Interface pour les statistiques de solde
 * @typedef {Object} SoldeStats
 * @property {number} count
 * @property {number} sum
 * @property {number} average
 */

/**
 * Interface pour les statistiques de transaction
 * @typedef {Object} TransactionStats
 * @property {number} count
 * @property {number} sumDepots
 * @property {number} sumRetraits
 */

/**
 * Interface pour les demandes de création de compte
 * @typedef {Object} CompteRequest
 * @property {number} solde
 * @property {TypeCompteValue} type
 */

/**
 * Interface pour les demandes de création de transaction
 * @typedef {Object} TransactionRequest
 * @property {TypeTransactionValue} type
 * @property {number} montant
 * @property {string} compteId
 */

export {};
