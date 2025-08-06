import React, { useEffect, useState } from 'react';
import { APIs } from '../services/HttpService';
import { Permission, Role } from '../interfaces/allInterface';

const PermissionEditor: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
    const [permissions, setPermissions] = useState<Permission[]>([]);

    // Load roles
    useEffect(() => {
        APIs.role.getRoles().then(res => setRoles(res.data));
    }, []);

    // Load permissions when role changes
    useEffect(() => {
        if (selectedRoleId) {
            APIs.permissions.getPermissionsForRole(selectedRoleId).then(res => {
                setPermissions(res.data);
            });
        }
    }, [selectedRoleId]);

    const handleCheckboxChange = (
        menuId: number,
        field: keyof Omit<Permission, 'menuId' | 'title'>
    ) => {
        setPermissions(prev =>
            prev.map(p =>
                p.menuId === menuId ? { ...p, [field]: !p[field] } : p
            )
        );
    };

    const handleSave = () => {
        APIs.permissions.savePermissions({
            roleId: selectedRoleId!,
            permissions: permissions.map(({ menuId, canView, canAdd, canEdit, canDelete }) => ({
                menuId,
                canView,
                canAdd,
                canEdit,
                canDelete
            }))
        }).then(() => alert('Permissions saved successfully!'));
    };

    return (
        <div>
            <h2>Permission Editor</h2>

            <label>Select Role: </label>
            <select onChange={e => setSelectedRoleId(Number(e.target.value))}>
                <option value="">-- Select Role --</option>
                {roles.map(role => (
                    <option key={role.roleId} value={role.roleId}>{role.roleName}</option>
                ))}
            </select>

            {permissions.length > 0 && (
                <table border={1} cellPadding={5} style={{ marginTop: 20 }}>
                    <thead>
                        <tr>
                            <th>Menu</th>
                            <th>View</th>
                            <th>Add</th>
                            <th>Edit</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {permissions.map(p => (
                            <tr key={p.menuId}>
                                <td>{p.title}</td>
                                <td><input type="checkbox" checked={p.canView} onChange={() => handleCheckboxChange(p.menuId, 'canView')} /></td>
                                <td><input type="checkbox" checked={p.canAdd} onChange={() => handleCheckboxChange(p.menuId, 'canAdd')} /></td>
                                <td><input type="checkbox" checked={p.canEdit} onChange={() => handleCheckboxChange(p.menuId, 'canEdit')} /></td>
                                <td><input type="checkbox" checked={p.canDelete} onChange={() => handleCheckboxChange(p.menuId, 'canDelete')} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {selectedRoleId && permissions.length > 0 && (
                <button onClick={handleSave} style={{ marginTop: 10 }}>Save Permissions</button>
            )}
        </div>
    );
};

export default PermissionEditor;
