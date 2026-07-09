import {
  executeMutation,
  executeQuery,
  getDataConnect,
  mutationRef,
  queryRef,
  type DataConnect
} from "firebase/data-connect";
import firebaseApp from "@/lib/firebase";

const connectorConfig = {
  location: process.env.NEXT_PUBLIC_FIREBASE_DATACONNECT_LOCATION,
  service: process.env.NEXT_PUBLIC_FIREBASE_DATACONNECT_SERVICE,
  connector: process.env.NEXT_PUBLIC_FIREBASE_DATACONNECT_CONNECTOR
};

const missingConnectorConfig = [
  ["NEXT_PUBLIC_FIREBASE_DATACONNECT_LOCATION", connectorConfig.location],
  ["NEXT_PUBLIC_FIREBASE_DATACONNECT_SERVICE", connectorConfig.service],
  ["NEXT_PUBLIC_FIREBASE_DATACONNECT_CONNECTOR", connectorConfig.connector]
]
  .filter(([, value]) => !value)
  .map(([key]) => key);

export const hasDataConnectConfig = Boolean(
  firebaseApp &&
    connectorConfig.location &&
    connectorConfig.service &&
    connectorConfig.connector
);

const configuredFirebaseApp = firebaseApp;

export const dataConnect: DataConnect | null = hasDataConnectConfig && configuredFirebaseApp
  ? getDataConnect(configuredFirebaseApp, {
      location: connectorConfig.location!,
      service: connectorConfig.service!,
      connector: connectorConfig.connector!
    })
  : null;

function requireDataConnect() {
  if (!dataConnect) {
    throw new Error(
      `Firebase Data Connect is not configured. Add these values to .env.local or .env: ${missingConnectorConfig.join(", ")}.`
    );
  }

  return dataConnect;
}

export async function runDataConnectMutation<Data, Variables>(operationName: string, variables: Variables) {
  const ref = mutationRef<Data, Variables>(requireDataConnect(), operationName, variables);
  const result = await executeMutation(ref);
  return result.data;
}

export async function runDataConnectQuery<Data, Variables>(operationName: string, variables: Variables) {
  const ref = queryRef<Data, Variables>(requireDataConnect(), operationName, variables);
  const result = await executeQuery(ref);
  return result.data;
}
