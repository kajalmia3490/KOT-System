import { createContext, useState } from "react";

export const TableContext = createContext();

export default function TableProvider({ children }) {
    const [tables, setTables] = useState([]);

    const createTable = (number) => {
        setTables(prev => [
            ...prev,
            { number, status: "Vacant" }
        ]);
    };

    const updateTableStatus = (number, status) => {
        setTables(prev =>
            prev.map(t =>
                t.number === number ? { ...t, status } : t
            )
        );
    };

    return (
        <TableContext.Provider value={{
            tables,
            createTable,
            updateTableStatus
        }}>
            {children}
        </TableContext.Provider>
    );
}