import { useContext } from 'react';
import { LookupContext, type LookupContextType } from '../context/lookupContextValue';

export const useLookup = (): LookupContextType => {
  const context = useContext(LookupContext);
  if (!context) {
    throw new Error('useLookup must be used within a LookupProvider');
  }
  return context;
};
