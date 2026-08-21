import sys
import yt_dlp
import os
from yt_dlp.networking.impersonate import ImpersonateTarget

def download(url, format_type, quality, output_path, filename_template=''):
    common_opts = {
        'http_headers': {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        },
        'geo_bypass': True,
        'impersonate': ImpersonateTarget('chrome'),
        'retries': 10,
        'fragment_retries': 10,
        'skip_unavailable_fragments': False,
        'extractor_retries': 5,
        'sleep_interval': 2,
        'max_sleep_interval': 5,
        'referer': 'https://www.youtube.com/',
    }

    if format_type == "mp3":
        ydl_opts = {
            'format': 'bestaudio/best',
            'outtmpl': output_path,
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }],
        }
    else:
        if quality == 'best':
            format_str = 'bestvideo+bestaudio/best'
        else:
            height = quality.replace('p', '')
            format_str = (
                f'bestvideo[height<={height}]+bestaudio/'
                f'best[height<={height}]'
            )
        ydl_opts = {
            'format': format_str,
            'outtmpl': output_path,
            'merge_output_format': 'mp4',
        }

    ydl_opts.update(common_opts)

    if filename_template:
        if os.path.dirname(filename_template):
            ydl_opts['outtmpl'] = filename_template
        else:
            ydl_opts['outtmpl'] = os.path.join(os.path.dirname(output_path), filename_template)
    else:
        ydl_opts['outtmpl'] = output_path

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])


if __name__ == "__main__":
    url = sys.argv[1]
    format_type = sys.argv[2]
    quality = sys.argv[3]
    output_path = sys.argv[4]
    filename_template = sys.argv[5] if len(sys.argv) > 5 else ''

    download(url, format_type, quality, output_path, filename_template)
