import React from 'react'

// #F6F1DE - Bej
// #3E3F5B - Blue marine
// #8AB2A6 - Verde inchis
// #ACD3A8 - Verde deschis

export const DivStyle: React.CSSProperties = {
    height: "100vh",
    background: "#F6F1DE",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    overflowY: "auto"
};

export const CenterBoxSx: React.CSSProperties = {
    position: "relative",
    background: "#FFFFFF",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "40px",
    boxShadow: "0px 4px 20px rgba(62,63,91,0.5)",
    borderRadius: "10px",
    overflowY: "auto",
};

export const TitleTypoSx: React.CSSProperties = {
    fontSize: "36px",
    color: "#3E3F5B",
    mt: "10px"
};

export const TextFieldSx: React.CSSProperties = {
    width: "250px",
    '& .MuiInputBase-input': {
        color: '#3E3F5B',
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': {
            borderColor: '#8AB2A6',
            borderWidth: 3
        },
        '&:hover fieldset': {
            borderColor: '#8AB2A6',
            borderWidth: 3
        },
        '&.Mui-focused fieldset': {
            borderColor: '#ACD3A8',
            borderWidth: 3
        },
    },
    '& .MuiInputLabel-root': {
        color: "#3E3F5B",
    },
    '& .MuiInputLabel-root.Mui-focused': {
        color: "#3E3F5B",
    }
};

export const ForgotPasswordTypoSx: React.CSSProperties = {
    alignSelf: "flex-end",
    fontSize: "14px",
    color: "#3E3F5B",
    cursor: "pointer",
    textDecoration: "underline",
    '&:hover': {
        color: "#8AB2A6",
    },
    '&:active': {
        color: "#ACD3A8",
    }
};

export const ButtonSx: React.CSSProperties = {
    width: "190px",
    height: "60px",
    borderRadius: "50px",
    border: "3px solid #8AB2A6",
    backgroundColor: "#FFFFFF",
    color: "#8AB2A6",
    fontSize: "20px",
    textTransform: "none",
    transition: "all 0.3s ease",
    '&:hover': {
        backgroundColor: "#8AB2A6",
        color: "#FFFFFF",
    },
    '&:active': {
        backgroundColor: "#ACD3A8",
        color: "#FFFFFF",
    }
};

export const BackButtonSx: React.CSSProperties = {
    position: "absolute",
    top: "10px",
    left: "10px",
    borderRadius: "50px",
    background: "#FFFFFF",
    color: "#8AB2A6",
    fontSize: "16px",
    textTransform: "none",
    transition: "all 0.3s ease",
    '&:hover': {
        backgroundColor: "#8AB2A6",
        color: "#FFFFFF",
    },
    '&:active': {
        backgroundColor: "#ACD3A8",
        color: "#FFFFFF",
    }
};