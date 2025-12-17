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

export const LeftBoxSx: React.CSSProperties = {
    width: "20%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "10px",
    borderRight: "3px solid #8AB2A6",
    overflowY: "auto"
};

export const FilterTypoSx: React.CSSProperties = {
    width: "100%",
    fontSize: "26px",
    color: "#3E3F5B",
    textAlign: "center",
};

export const TypoSx: React.CSSProperties = {
    width: "100%",
    fontSize: "20px",
    color: "#3E3F5B",
};

export const SearchBoxSx: React.CSSProperties = {
    height: "45px",
    width: "100%",
    display: "flex",
    border: "3px solid #8AB2A6",
    borderRadius: "3px",
    padding: "0px 10px 0px 10px",
};

export const SearchInputSx: React.CSSProperties = {
    color: "#3E3F5B",
    width: "100%"
};

export const OutlinedInputSx: React.CSSProperties = {
    height: "46px",
    background: "#FFFFFF",
    '& .MuiOutlinedInput-notchedOutline': {
        borderColor: "#8AB2A6",
        borderWidth: "3px"
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: "#8AB2A6"
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: "#8AB2A6"
    }
};

export const MenuItemSx: React.CSSProperties = {
    '&:hover': {
        background: '#8AB2A6',
        color: '#FFFFFF'
    },
    '&.Mui-selected': {
        background: '#ACD3A8',
        color: '#FFFFFF'
    },
    '&.Mui-selected:hover': {
        background: '#ACD3A8',
        color: '#FFFFFF'
    }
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

export const RightBoxSx: React.CSSProperties = {
    width: "80%",
    display: "flex",
    alignItems: "flex-start",
    flexWrap: "wrap",
    columnGap: "20px",
    rowGap: "10px",
    padding: "10px"
};

export const NoAttractionTypoSx: React.CSSProperties = {
    fontSize: "20px",
    margin: 'auto',
    textAlign: 'center',
    color: "#3E3F5B"
};

export const truncatedNameSx: React.CSSProperties = {
    color: '#3E3F5B',
    display: '-webkit-box',
    WebkitLineClamp: 1,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
};

export const truncatedDescriptionSx: React.CSSProperties = {
    color: '#3E3F5B',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: '1.5rem',
    minHeight: '3rem'
};

export const CardContentBoxSx: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    padding: "0px 15px 15px 15px"
};

export const FavoriteBoxSx: React.CSSProperties = {
    position: 'absolute',
    display: 'flex',
    top: "35%",
    right: 8,
    borderRadius: '50%',
    padding: '6px',
    zIndex: 1,
}

export const CardSx: React.CSSProperties = {
    position: 'relative',
    height: 345,
    width: 345,
    background: "#ACD3A8"
}

export const ChipSx: React.CSSProperties = {
    position: 'absolute',
    top: 8,
    left: 8
}