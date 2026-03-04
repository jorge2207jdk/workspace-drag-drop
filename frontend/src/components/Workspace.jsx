import React, { useContext, useState, useRef, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { DndProvider, useDrop } from 'react-dnd';
import { HTML5Backend, NativeTypes } from 'react-dnd-html5-backend';

// Helper icon component
const FileIcon = ({ type }) => {
    if (type.includes('image/')) return <span>🖼️</span>;
    if (type.includes('video/')) return <span>🎬</span>;
    if (type.includes('audio/')) return <span>🎵</span>;
    if (type.includes('pdf')) return <span>📄</span>;
    if (type.includes('text/') || type.includes('document')) return <span>📝</span>;
    return <span>📁</span>; // Default Document
};

// File Viewer Modal Component
const FileViewer = ({ file, onClose }) => {
    if (!file) return null;

    const fileUrl = URL.createObjectURL(file.rawFile);

    // Clean up object URL on unmount to prevent memory leaks
    useEffect(() => {
        return () => URL.revokeObjectURL(fileUrl);
    }, [fileUrl]);

    const renderContent = () => {
        if (file.type.includes('image/')) {
            return <img src={fileUrl} alt={file.name} style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '8px' }} />;
        }
        if (file.type.includes('video/')) {
            return <video controls src={fileUrl} style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '8px' }} />;
        }
        if (file.type.includes('audio/')) {
            return <audio controls src={fileUrl} style={{ width: '100%', minWidth: '300px' }} />;
        }
        if (file.type.includes('pdf')) {
            return <iframe src={fileUrl} title={file.name} style={{ width: '100%', height: '70vh', border: 'none', borderRadius: '8px' }} />;
        }
        // Generic fallback for plain text or unknown types mapped to text
        if (file.type.includes('text/')) {
            return <iframe src={fileUrl} title={file.name} style={{ width: '100%', height: '70vh', border: '1px solid var(--border-color)', borderRadius: '8px', background: '#fff' }} />;
        }
        return (
            <div style={{ textAlign: 'center', opacity: 0.7 }}>
                <p style={{ fontSize: '3rem', margin: 0 }}>📁</p>
                <p>Vista previa no disponible para este tipo de archivo.</p>
                <p><a href={fileUrl} download={file.name} style={{ color: 'var(--primary)' }}>Descárgalo aquí</a> para abrirlo localmente.</p>
            </div>
        );
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 style={{ margin: 0, fontSize: '1.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {file.name}
                    </h3>
                    <button className="btn-close" onClick={onClose}>×</button>
                </div>
                <div className="modal-body">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

const WorkspaceLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    // Refs for specific inputs
    const docsRef = useRef(null);
    const photosRef = useRef(null);
    const videosRef = useRef(null);
    const musicRef = useRef(null);

    const [files, setFiles] = useState([]);
    const [viewingFile, setViewingFile] = useState(null); // the file currently opened in modal

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Add files to state
    const addFiles = (newFiles) => {
        const formattedFiles = Array.from(newFiles).map((file) => ({
            name: file.name,
            size: (file.size / 1024).toFixed(1) + ' KB',
            type: file.type || 'Unknown type',
            rawFile: file,
            id: Math.random().toString(36).substring(7)
        }));

        setFiles((prev) => [...prev, ...formattedFiles]);
    };

    // DropZone setup using NativeTypes.FILE
    const [{ isOver, canDrop }, dropRef] = useDrop(() => ({
        accept: [NativeTypes.FILE],
        drop: (item) => {
            // Access the native files from the drop monitor
            if (item.files) {
                addFiles(item.files);
            }
        },
        collect: (monitor) => ({
            isOver: !!monitor.isOver(),
            canDrop: !!monitor.canDrop()
        })
    }));

    // Handle manual file selection via input button
    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            addFiles(e.target.files);
            // Reset input so the same file can be uploaded again if needed
            e.target.value = null;
        }
    };

    const removeFile = (id, e) => {
        e.stopPropagation(); // prevent opening the viewer
        setFiles(files.filter(f => f.id !== id));
    };

    return (
        <div className="app-container">
            <nav className="navbar">
                <div className="navbar-brand">DynoSpace</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>Welcome, <strong>{user?.username}</strong></span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="workspace-layout" style={{ flexDirection: 'column' }}>

                {/* Top toolbar with File Buttons */}
                <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <h3 style={{ margin: 0 }}>My Files</h3>
                        <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.7 }}>Arrastra tus archivos aquí abajo, o usa los botones para buscarlos específicamente.</p>
                    </div>

                    <div className="filter-buttons">
                        {/* Hidden Inputs */}
                        <input type="file" multiple accept=".pdf,.doc,.docx,.txt" ref={docsRef} onChange={handleFileSelect} style={{ display: 'none' }} />
                        <input type="file" multiple accept="image/*" ref={photosRef} onChange={handleFileSelect} style={{ display: 'none' }} />
                        <input type="file" multiple accept="video/*" ref={videosRef} onChange={handleFileSelect} style={{ display: 'none' }} />
                        <input type="file" multiple accept="audio/*" ref={musicRef} onChange={handleFileSelect} style={{ display: 'none' }} />

                        <button className="btn-secondary" onClick={() => docsRef.current.click()}>
                            <span>📝</span> Buscar Documentos
                        </button>
                        <button className="btn-secondary" onClick={() => photosRef.current.click()}>
                            <span>🖼️</span> Buscar Fotos
                        </button>
                        <button className="btn-secondary" onClick={() => videosRef.current.click()}>
                            <span>🎬</span> Buscar Videos
                        </button>
                        <button className="btn-secondary" onClick={() => musicRef.current.click()}>
                            <span>🎵</span> Buscar Música
                        </button>
                    </div>
                </div>

                {/* Main Drag and drop zone */}
                <main
                    ref={dropRef}
                    className={`drop-zone glass-panel ${isOver ? 'is-over' : ''}`}
                    style={{
                        marginTop: '1rem',
                        border: isOver ? '2px dashed var(--primary)' : '2px dashed var(--border-color)',
                        transition: 'all 0.3s ease',
                        minHeight: '60vh'
                    }}
                >
                    {files.length === 0 ? (
                        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: 0.5 }}>
                            <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>📥</span>
                            <p>Arrastra y suelta tus archivos seleccionados aquí</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignContent: 'flex-start', width: '100%' }}>
                            {files.map((file) => (
                                <div
                                    key={file.id}
                                    className="dropped-item file-card"
                                    onClick={() => setViewingFile(file)}
                                    style={{
                                        flexDirection: 'column',
                                        alignItems: 'flex-start',
                                        gap: '0.5rem',
                                        position: 'relative',
                                        cursor: 'pointer'
                                    }}
                                    title="Haz clic para abrir"
                                >
                                    <button
                                        onClick={(e) => removeFile(file.id, e)}
                                        style={{ position: 'absolute', top: 5, right: 10, background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: 0.6, zIndex: 2 }}
                                        title="Eliminar"
                                    >
                                        ×
                                    </button>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
                                        <div style={{ fontSize: '2rem' }}>
                                            <FileIcon type={file.type} />
                                        </div>
                                        <div style={{ overflow: 'hidden' }}>
                                            <h4 style={{ margin: 0, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                                                {file.name}
                                            </h4>
                                            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{file.size}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {/* Interactive Modal File Viewer */}
            {viewingFile && (
                <FileViewer file={viewingFile} onClose={() => setViewingFile(null)} />
            )}
        </div>
    );
};

const Workspace = () => {
    return (
        <DndProvider backend={HTML5Backend}>
            <WorkspaceLayout />
        </DndProvider>
    );
};

export default Workspace;
