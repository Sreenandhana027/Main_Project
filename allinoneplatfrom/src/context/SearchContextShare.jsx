import { createContext, useMemo, useState } from "react";

export const searchContext = createContext();

function SearchContextShare({ children }) {
  const [searchKey, setSearchKey] = useState("");
  const [locationKey, setLocationKey] = useState("");

  const value = useMemo(
    () => ({ searchKey, setSearchKey, locationKey, setLocationKey }),
    [searchKey, locationKey]
  );

  return (
    <searchContext.Provider value={value}>
      {children}
    </searchContext.Provider>
  );
}

export default SearchContextShare;
