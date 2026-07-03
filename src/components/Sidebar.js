import React, { Component } from 'react';

const TYPE_ICONS = {
  folder: '📁',
  image:  '🖼️',
  video:  '🎬',
  pdf:    '📄',
  text:   '📝',
  doc:    '📃',
  unknown:'📎'
};

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

class Sidebar extends Component {
  constructor(props) {
    super(props);
    this.state = {
      entries: [],
      loading: false,
      error: null,
      breadcrumbs: []
    };
    this.handleClick = this.handleClick.bind(this);
    this.handleBreadcrumb = this.handleBreadcrumb.bind(this);
  }

  componentDidMount() {
    this.loadDir(this.props.currentPath || '');
  }

  componentDidUpdate(prevProps) {
    if (prevProps.currentPath !== this.props.currentPath) {
      this.loadDir(this.props.currentPath);
    }
  }

  loadDir(dirPath) {
    this.setState({ loading: true, error: null });
    fetch(`/api/files?path=${encodeURIComponent(dirPath)}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        const breadcrumbs = dirPath
          ? dirPath.split('/').reduce((acc, part, i, arr) => {
              acc.push({ label: part, path: arr.slice(0, i + 1).join('/') });
              return acc;
            }, [{ label: 'Home', path: '' }])
          : [{ label: 'Home', path: '' }];
        this.setState({ entries: data.entries, loading: false, breadcrumbs });
      })
      .catch(err => this.setState({ error: err.message, loading: false }));
  }

  handleClick(entry) {
    if (entry.isDirectory) {
      this.props.onNavigate(entry.path);
    } else {
      this.props.onFileSelect(entry);
    }
  }

  handleBreadcrumb(path) {
    this.props.onNavigate(path);
  }

  render() {
    const { entries, loading, error, breadcrumbs } = this.state;
    const { selectedFile } = this.props;

    return (
      <aside className="sidebar">
        <nav className="breadcrumbs">
          {breadcrumbs.map((crumb, i) => (
            <span key={crumb.path}>
              {i > 0 && <span className="breadcrumb-sep">/</span>}
              <button
                className="breadcrumb-btn"
                onClick={() => this.handleBreadcrumb(crumb.path)}
              >
                {crumb.label}
              </button>
            </span>
          ))}
        </nav>

        {loading && <div className="sidebar-msg">Loading...</div>}
        {error && <div className="sidebar-msg error">Error: {error}</div>}

        <ul className="file-list">
          {entries.map(entry => (
            <li
              key={entry.path}
              className={
                'file-item' +
                (entry.isDirectory ? ' is-dir' : '') +
                (selectedFile && selectedFile.path === entry.path ? ' selected' : '')
              }
              onClick={() => this.handleClick(entry)}
              title={entry.name}
            >
              <span className="file-icon">{TYPE_ICONS[entry.type] || TYPE_ICONS.unknown}</span>
              <span className="file-name">{entry.name}</span>
              {!entry.isDirectory && (
                <span className="file-size">{formatSize(entry.size)}</span>
              )}
            </li>
          ))}
          {!loading && entries.length === 0 && (
            <li className="sidebar-msg">Empty folder</li>
          )}
        </ul>
      </aside>
    );
  }
}

export default Sidebar;
