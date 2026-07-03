import React, { Component } from 'react';
import Sidebar from './components/Sidebar';
import Viewer from './components/Viewer';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedFile: null,
      currentPath: ''
    };
    this.handleFileSelect = this.handleFileSelect.bind(this);
    this.handleNavigate = this.handleNavigate.bind(this);
  }

  handleFileSelect(file) {
    this.setState({ selectedFile: file });
  }

  handleNavigate(path) {
    this.setState({ currentPath: path, selectedFile: null });
  }

  render() {
    return (
      <div className="app">
        <header className="app-header">
          <span className="app-logo">&#128194;</span>
          <h1>File Browser</h1>
        </header>
        <div className="app-body">
          <Sidebar
            currentPath={this.state.currentPath}
            onFileSelect={this.handleFileSelect}
            onNavigate={this.handleNavigate}
            selectedFile={this.state.selectedFile}
          />
          <Viewer file={this.state.selectedFile} />
        </div>
      </div>
    );
  }
}

export default App;
