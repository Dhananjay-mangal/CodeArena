const cookieOptions = (maxAge) => {
    return {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/",
        maxAge
    };
};

export { cookieOptions };