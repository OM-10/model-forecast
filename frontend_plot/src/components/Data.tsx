import { Loader } from '@aws-amplify/ui-react';
import React from 'react';

import Alert from './Alert.tsx';


interface Loaded<T> {
  type: "Loaded";
  value: T;
  set(value: T): void;
  reload(): Promise<void>;
}

interface Loading {
  type: "Loading";
}

interface LoadError {
  type: "LoadError";
  error: Error;
}

type LoadState<T> = Loaded<T> | Loading | LoadError;

export function useData<T>(
  loader: () => Promise<T>
): LoadState<T> {
  const [state, setState] = React.useState<LoadState<T>>({ type: "Loading" });

  const doLoad = React.useCallback(
    async (): Promise<void> => {
      try {
        function updateValue(value: T) {
          // eslint-disable-next-line @eslint-react/hooks-extra/no-direct-set-state-in-use-effect
          setState({
            type: "Loaded",
            value,
            reload: doLoad,
            set: updateValue,
          });
        }
        setState({ type: "Loading" });
        const value = await loader();
        updateValue(value);
      } catch (e) {
        console.error(e);
        const error = e instanceof Error ? e : new Error("Unknown error.");
        setState({ type: "LoadError", error });
      }
    },
    [loader],
  );

  React.useEffect(() => {
    doLoad();
  }, [doLoad]);

  return state;
}

function DefaultLoader() {
  return (
    <div className="w-full text-center">
      <Loader size="large" className="w-32! h-32! m-16!" />
    </div>
  );
}

export interface DataRecipientProps<T> {
  value: T;
  reload(): Promise<void>;
  set(value: T): void;
}

export interface DataProps<T> {
  loadState: LoadState<T>;
  loading?: React.ReactNode;
  children?: React.ReactNode | React.FC<DataRecipientProps<T>>;
}

export function Data<T>({ loadState, loading, children }: DataProps<T>) {
  if (loadState.type === "Loading") {
    return loading || <DefaultLoader />;
  }

  if (loadState.type === "LoadError") {
    return <Alert theme="error" message="An error occurred trying to load this page." />;
  }

  if (typeof children !== "function") {
    return <>{children}</>;
  }

  const { type: _type, ...childProps } = loadState;
  return (
    <>{children(childProps)}</>
  );
}

export interface DataLoaderProps<T> {
  loader(): Promise<T>;
  loading?: React.ReactNode;
  children?: React.ReactNode | React.FC<DataRecipientProps<T>>;
}

export function DataLoader<T>({ loader, loading, children }: DataLoaderProps<T>) {
  const loadState = useData(loader);
  return <Data loadState={loadState} loading={loading}>{children}</Data>;
}
