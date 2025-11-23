import React, { createContext, useContext, useState, useReducer } from 'react';

const InterviewContext = createContext();

const initialState = {
    status: 'idle', // idle, setup, active, feedback
    config: {
        role: '',
        industry: '',
        experience: '',
        jobDescription: null,
    },
    messages: [], // { role: 'user' | 'assistant', content: '' }
    feedback: null,
};

function interviewReducer(state, action) {
    switch (action.type) {
        case 'START_SETUP':
            return { ...state, status: 'setup' };
        case 'START_INTERVIEW':
            return {
                ...state,
                status: 'active',
                config: action.payload,
                messages: []
            };
        case 'ADD_MESSAGE':
            return {
                ...state,
                messages: [...state.messages, action.payload]
            };
        case 'END_INTERVIEW':
            return { ...state, status: 'feedback' };
        case 'SET_FEEDBACK':
            return { ...state, feedback: action.payload };
        case 'RESET':
            return initialState;
        default:
            return state;
    }
}

export function InterviewProvider({ children }) {
    const [state, dispatch] = useReducer(interviewReducer, initialState);

    return (
        <InterviewContext.Provider value={{ state, dispatch }}>
            {children}
        </InterviewContext.Provider>
    );
}

export function useInterview() {
    const context = useContext(InterviewContext);
    if (!context) {
        throw new Error('useInterview must be used within an InterviewProvider');
    }
    return context;
}
