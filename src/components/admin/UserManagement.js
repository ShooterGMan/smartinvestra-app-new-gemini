import React, { useState, useEffect } from 'react';
import { db, collection, getDocs } from '../../config/firebase';
import TransactionManagerModal from '../modals/TransactionManagerModal';

const UserManagement = ({ onTransactionMade }) => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [managingUser, setManagingUser] = useState(null);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoadingUsers(true);
            try {
                const querySnapshot = await getDocs(collection(db, "users"));
                const usersList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setUsers(usersList);
                setFilteredUsers(usersList);
            } catch (error) {
                console.error("Error fetching users:", error);
            }
            setLoadingUsers(false);
        };
        fetchUsers();
    }, []);

    useEffect(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        if (!lowercasedTerm) {
            setFilteredUsers(users);
            return;
        }
        const filtered = users.filter(user =>
            user.name?.toLowerCase().includes(lowercasedTerm) ||
            user.email?.toLowerCase().includes(lowercasedTerm)
        );
        setFilteredUsers(filtered);
    }, [searchTerm, users]);

    return (
        <>
            <div className="card p-6">
                <h2 className="text-xl font-semibold text-white">User Management</h2>
                <div className="mt-4">
                    <input type="text" placeholder="Search by Name or Email..." className="form-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <div className="mt-6 overflow-x-auto">
                    {loadingUsers ? ( <p className="text-center text-gray-400">Loading users...</p> ) : (
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-4 font-semibold">Name</th>
                                    <th className="p-4 font-semibold">Email</th>
                                    <th className="p-4 font-semibold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="border-b border-gray-700 last:border-b-0">
                                        <td className="p-4">{user.name || 'N/A'}</td>
                                        <td className="p-4">{user.email}</td>
                                        <td className="p-4 space-x-2 text-center">
                                            <button onClick={() => setManagingUser(user)} className="px-3 py-1 text-sm font-semibold rounded bg-gray-600 hover:bg-gray-700">
                                                Manage Transactions
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
            
            {managingUser && (
                <TransactionManagerModal
                    user={managingUser}
                    onClose={() => setManagingUser(null)}
                    onTransactionAdd={onTransactionMade}
                />
            )}
        </>
    );
};

export default UserManagement;