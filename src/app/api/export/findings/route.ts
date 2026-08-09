import {NextResponse} from "next/server";
export function GET(request:Request){const url=new URL("/api/export/findings.csv",request.url);url.search=new URL(request.url).search;return NextResponse.redirect(url)}
