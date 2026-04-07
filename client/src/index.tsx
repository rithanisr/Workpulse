import React from 'react';
import ReactDOM from 'react-dom/client';
// import './index.css';
import App from './App';
import { ApolloProvider } from '@apollo/client';
import { client } from './apollo-client';
import reportWebVitals from './reportWebVitals';
import { AppSnackbarProvider } from './components/AppSnackbarProvider';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <ApolloProvider client={client}>
    <AppSnackbarProvider>
      <App/>
    </AppSnackbarProvider>
  </ApolloProvider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
