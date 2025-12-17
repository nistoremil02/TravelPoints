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
    overflowY: "auto",
    gap: "5%"
};

export const NavbarBoxSx: React.CSSProperties = {
    width: "90%",
    background: "#3E3F5B80",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: "10px",
    padding: "10px",
    gap: "10px",
    marginTop: "3%"
};

export const LogoTextSx: React.CSSProperties = {
    color: "#FFFFFF",
    fontSize: "20px"
};

export const NavbarCenterSx: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "10px"
};

export const NavButtonSx: React.CSSProperties = {
    color: "#FFFFFF",
    background: "transparent",
    borderRadius: "10px",
    textTransform: "none",
    fontSize: "18px",
    '&:hover': {
        background: "#3E3F5B"
    }
};

export const SignInButtonSx: React.CSSProperties = {
    background: "#3E3F5B",
    color: "#FFFFFF",
    borderRadius: "10px",
    textTransform: "none",
    fontSize: "18px",
    '&:hover': {
        background: "#242535"
    }
};

export const CenterBoxSx: React.CSSProperties = {
    position: "relative",
    maxWidth: "90%",
    background: "#FFFFFF",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "40px",
    boxShadow: "0px 4px 20px rgba(62,63,91,0.5)",
    borderRadius: "10px",
    gap: "40px"
};

export const TitleTypoSx: React.CSSProperties = {
    fontSize: "36px",
    color: "#3E3F5B",
    textAlign: "center",
    mb: "40px"
};

export const DownBoxSx: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "80px",
};

export const LeftBoxSx: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "30px"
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

export const DisabledTextFieldSx: React.CSSProperties = {
    width: "250px",
    "& .MuiOutlinedInput-root.Mui-disabled": {
        "& fieldset": {
            borderColor: "#3E3F5B80",
            borderWidth: 3
        },
        "& input": {
            color: "#3E3F5B80",
        },
    },
    '& .MuiInputLabel-root': {
        color: "#3E3F5B80",
    },
};

export const RightBoxSx: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px 0",
    gap: "20px"
};

export const ImageBoxSx: React.CSSProperties = {
    width: "300px",
    height: "300px",
    display: "flex",
    border: "3px solid #8AB2A6",
    borderRadius: "5px"
};

export const ImageStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "scale-down"
};

export const ChooseButtonSx: React.CSSProperties = {
    borderRadius: "50px",
    border: "3px solid #8AB2A6",
    backgroundColor: "#FFFFFF",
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

export const ButtonSx: React.CSSProperties = {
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