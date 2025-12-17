import React from 'react';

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
    height: "75%",
    minHeight: "70%",
    width: "90%",
    background: "#FFFFFF",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    boxShadow: "0px 4px 20px rgba(62,63,91,0.5)",
    borderRadius: "10px",
    overflowY: "auto"
};

export const LeftBoxSx: React.CSSProperties = {
    width: "50%",
    display: "flex",
    flexDirection: "column",
    padding: "40px",
    overflowX: "auto"
};

export const TitleTypoSx: React.CSSProperties = {
    fontSize: "36px",
    color: "#3E3F5B",
    textAlign: "center",
    mb: "40px"
};

export const TypoSx: React.CSSProperties = {
    fontSize: "16px",
    color: "#3E3F5B",
    textAlign: "justify"
};

export const RightBoxSx: React.CSSProperties = {
    width: "50%",
    display: "flex",
    flexDirection: "column",
    padding: "40px",
    gap: "40px",
};

export const FavoriteBoxSx: React.CSSProperties = {
    width: "100%",
    display: 'flex',
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "20px"
}

export const FavoriteIconBoxSx: React.CSSProperties = {
    display: 'flex',
    justifyContent: "center",
    alignItems: "center",
    borderRadius: '50%',
    padding: '14px'
}

export const ImageStyle: React.CSSProperties = {
    width: "100%",
    height: "auto",
    borderRadius: "5px",
    objectFit: "scale-down"
};

export const ButtonSx: React.CSSProperties = {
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
export const subjectEmail: React.CSSProperties = {
    width: "100%",
    padding: "10px",
    fontSize: "16px",
    backgroundColor: "white",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxShadow: "0px 2px 10px rgba(62,63,91,0.1)",
    boxSizing: "border-box",
};

export const messageEmail: React.CSSProperties = {
    width: "100%",
    padding: "10px",
    fontSize: "16px",
    backgroundColor: "white",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxShadow: "0px 2px 10px rgba(62,63,91,0.1)",
    boxSizing: "border-box",
    resize: "vertical",
};

export const emailBox: React.CSSProperties = {
    width: "100%",
    maxWidth: "600px",
    margin: "0 auto",
    padding: "30px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    backgroundColor: "white",
    border: "3px solid #8AB2A6",
    borderRadius: "12px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
    boxSizing: "border-box",
}


