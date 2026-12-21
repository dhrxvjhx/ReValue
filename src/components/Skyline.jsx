const WINDOWS = [80, 110, 140, 350, 380, 580, 610, 640, 785, 815, 845, 980, 1010];
const TREES = [[30, 350], [235, 340], [290, 360], [480, 345], [715, 355], [910, 345], [1080, 358], [1165, 340]];

/* Flat city drawing for the landing page; every colour is a theme token */
export default function Skyline({ className = "" }) {
    return (
        <svg
            viewBox="0 0 1200 420"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            className={className}
        >
            <path
                className="fill-secondary/15"
                d="M0 420V210h90v-60h70v270zM230 420V120l45-50 45 50v300zM420 420V180h120v240zM640 420V90h80v330zM820 420V160h110v260zM1010 420V110l50-40 50 40v310z"
            />
            <path
                className="fill-primary/40"
                d="M60 420V270h130v150zM330 420V230h100v190zM560 420V190h110v230zM760 420V250h120v170zM960 420V210h90v210zM1110 420V280h90v140z"
            />
            <g className="fill-surface/60">
                {WINDOWS.flatMap((x) =>
                    [290, 325].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="14" height="18" rx="2" />)
                )}
            </g>
            {TREES.map(([x, y]) => (
                <g key={x}>
                    <ellipse cx={x} cy={y} rx="30" ry="38" className="fill-secondary" />
                    <rect x={x - 3} y={y + 20} width="6" height="60" className="fill-primary" />
                </g>
            ))}
            <path d="M0 396q300-24 600 0t600 0v24H0z" className="fill-primary" />
        </svg>
    );
}
