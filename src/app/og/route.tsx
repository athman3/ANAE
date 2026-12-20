import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET() {
    return new ImageResponse(
        (
            <div
                style={{
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'white',
                }}
            >
                {/* Logo ANAE */}
                <svg
                    width="400"
                    height="544"
                    viewBox="0 0 187.52 255.2"
                    style={{
                        margin: '0 auto',
                    }}
                >
                    <defs>
                        <linearGradient id="linear-gradient" x1="93.76" y1="255.2" x2="93.76" y2="0" gradientUnits="userSpaceOnUse">
                            <stop offset="0" stopColor="#085230" />
                            <stop offset="0" stopColor="#085330" />
                            <stop offset=".1" stopColor="#0d6934" />
                            <stop offset=".21" stopColor="#117a38" />
                            <stop offset=".35" stopColor="#14863b" />
                            <stop offset=".54" stopColor="#168e3c" />
                            <stop offset="1" stopColor="#17903d" />
                        </linearGradient>
                        <linearGradient id="linear-gradient-2" x1="100.47" y1="206.87" x2="100.47" y2="65.83" gradientUnits="userSpaceOnUse">
                            <stop offset="0" stopColor="#801618" />
                            <stop offset=".19" stopColor="#a2191c" />
                            <stop offset=".39" stopColor="#bd1c1f" />
                            <stop offset=".59" stopColor="#d11f22" />
                            <stop offset=".79" stopColor="#dd2023" />
                            <stop offset="1" stopColor="#e12124" />
                        </linearGradient>
                    </defs>
                    <g fill="url(#linear-gradient)">
                        <path d="M48 0 L69 9 C74.077 28.222 78.181 47.444 81.039 66.666 A74.02 74.02 0 0 0 56.196 81.591 C55.067 54.394 52.08 27.197 48 0 Z" />
                        <path d="M139.52 0 L118.52 9 C113.824 26.78 109.96 44.559 107.145 62.339 A74.02 74.02 0 0 1 132.098 67.083 C133.55 44.722 136.166 22.361 139.52 0 Z" />
                        <path d="M84.719 100.398 C85.298 108.932 85.6 117.466 85.6 126 C85.6 140.54 84.597 155.08 82.422 169.619 A53.25 53.25 0 0 1 84.719 100.398 Z" />
                        <path d="M103.932 87.026 C102.74 98.824 102.054 110.622 101.938 122.421 H111.08 L121.2 91.274 L131.32 122.421 C130.981 116.614 130.829 110.807 130.829 105 C130.829 97.865 130.972 90.73 131.244 83.595 A53.25 53.25 0 0 0 103.932 87.026 Z" />
                        <path d="M104.537 165.674 C105.508 172.863 106.762 180.051 108.32 187.239 A53.25 53.25 0 0 0 144.131 185.648 C141.643 178.99 139.572 172.332 137.863 165.674 L121.2 153.568 Z" />
                        <path d="M45.662 179.225 C37.197 204.549 22.959 229.873 0 255.2 H54.8 C63.583 238.005 70.262 220.812 75.117 203.62 A74.02 74.02 0 0 1 45.662 179.225 Z" />
                        <path d="M148.701 196.811 C157.382 216.273 169.876 235.736 187.52 255.2 H132.72 C125.008 240.102 118.918 225.004 114.26 209.908 A74.02 74.02 0 0 0 148.701 196.811 Z" />
                    </g>
                    <g fill="url(#linear-gradient-2)">
                        <path d="M163.681 95.779 A70.52 70.52 0 1 0 163.681 176.921 A56.75 56.75 0 1 1 163.681 95.779 Z" />
                        <path d="M121.2 102.6 L128.777 125.921 L153.298 125.921 L133.46 140.334 L141.038 163.654 L121.2 149.241 L101.362 163.654 L108.94 140.334 L89.102 125.921 L113.623 125.921 Z" />
                    </g>
                </svg>
            </div>
        ),
        {
            width: 1200,
            height: 630,
        },
    );
}
