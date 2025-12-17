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
    height: "75%",
    width: "90%",
    background: "#FFFFFF",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px 0px 0px 0px",
    boxShadow: "0px 4px 20px rgba(62,63,91,0.5)",
    borderRadius: "10px"
};

export const TitleTypoSx: React.CSSProperties = {
    fontSize: "36px",
    color: "#3E3F5B",
    textAlign: "center",
    mb: "20px"
};

export const DownBoxSx: React.CSSProperties = {
    height: "100%",
    width: "100%",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    borderTop: "3px solid #8AB2A6",
    overflowY: "auto"
};

export const TableContainerSx: React.CSSProperties = {
    boxShadow: 3,
    borderRadius: '0px'
};

export const TableHeadSx: React.CSSProperties = {
    backgroundColor: '#8AB2A6'
};

export const TableCellHeadTypoSx: React.CSSProperties = {
    fontWeight: 'bold',
    fontSize: '20px',
    color: "#3E3F5B",
    textAlign: 'center'
};

export const TableRowSx: React.CSSProperties = {
    borderBottom: '2px solid #8AB2A6'
};

export const TableCellBodySx: React.CSSProperties = {
    width: 30,
    height: 30,
    mx: "auto"
};

export const TableCellBodyTypoSx: React.CSSProperties = {
    color: "#3E3F5B",
    fontSize: '18px',
    textAlign: 'center'
};