import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { OrbitalShapeId } from './orbitalOccupancy.ts'
import { buildOrbitalCloudGeometry, buildOrbitalGeometries } from './orbitalGeometry.ts'
import { orbitalVisualScale } from './orbitalShapes.ts'

export type OrbitalStyle = 'lobe' | 'cloud'

interface Props {
  n: number
  shape: OrbitalShapeId
  style?: OrbitalStyle
}

function makeAxisBadgeTexture(axis: 'x' | 'y' | 'z'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, 64, 64)
  ctx.beginPath()
  ctx.arc(32, 32, 24, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(11, 18, 29, 0.85)'
  ctx.fill()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
  ctx.stroke()

  ctx.fillStyle = '#e2e8f0'
  ctx.font = 'bold 28px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(axis, 32, 33)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * 3D real spherical-harmonic angular orbital visualization & hydrogenic |psi|^2 probability point cloud.
 * Positive wavefunction phase (+) is cobalt/sky blue; negative phase (-) is warm amber.
 * Chemistry axes: +x = Three.js +X, +z = Three.js +Y (quantization axis), +y = Three.js -Z.
 */
export function OrbitalViewer3D({ n, shape, style = 'lobe' }: Props) {
  const scale = orbitalVisualScale(n)

  const geometries = useMemo(
    () => (style === 'lobe' ? buildOrbitalGeometries(shape, scale) : null),
    [style, shape, scale],
  )
  const cloudGeo = useMemo(
    () => (style === 'cloud' ? buildOrbitalCloudGeometry(n, shape, scale) : null),
    [style, n, shape, scale],
  )

  const resources = useMemo(() => {
    const posMat = new THREE.MeshStandardMaterial({
      color: '#3b82f6',
      roughness: 0.28,
      metalness: 0.08,
      emissive: '#102854',
      emissiveIntensity: 0.24,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    })
    const negMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.3,
      metalness: 0.08,
      emissive: '#3d2204',
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    })
    const cloudMat = new THREE.PointsMaterial({
      size: 0.055,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    })
    const nucleusGeo = new THREE.SphereGeometry(0.1, 18, 14)
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: '#e8eef7',
      roughness: 0.35,
      metalness: 0.25,
    })
    const axisGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 8)
    const axisMat = new THREE.MeshBasicMaterial({
      color: '#4b6282',
      transparent: true,
      opacity: 0.5,
    })

    const xTex = makeAxisBadgeTexture('x')
    const yTex = makeAxisBadgeTexture('y')
    const zTex = makeAxisBadgeTexture('z')
    const xSpriteMat = xTex ? new THREE.SpriteMaterial({ map: xTex, transparent: true, depthTest: false }) : null
    const ySpriteMat = yTex ? new THREE.SpriteMaterial({ map: yTex, transparent: true, depthTest: false }) : null
    const zSpriteMat = zTex ? new THREE.SpriteMaterial({ map: zTex, transparent: true, depthTest: false }) : null

    return {
      posMat,
      negMat,
      cloudMat,
      nucleusGeo,
      nucleusMat,
      axisGeo,
      axisMat,
      xTex,
      yTex,
      zTex,
      xSpriteMat,
      ySpriteMat,
      zSpriteMat,
    }
  }, [])

  useEffect(() => {
    return () => {
      geometries?.positive.dispose()
      geometries?.negative?.dispose()
    }
  }, [geometries])

  useEffect(() => {
    return () => {
      cloudGeo?.dispose()
    }
  }, [cloudGeo])

  useEffect(() => {
    return () => {
      resources.posMat.dispose()
      resources.negMat.dispose()
      resources.cloudMat.dispose()
      resources.nucleusGeo.dispose()
      resources.nucleusMat.dispose()
      resources.axisGeo.dispose()
      resources.axisMat.dispose()
      resources.xSpriteMat?.dispose()
      resources.ySpriteMat?.dispose()
      resources.zSpriteMat?.dispose()
      resources.xTex?.dispose()
      resources.yTex?.dispose()
      resources.zTex?.dispose()
    }
  }, [resources])

  const axisLen = scale * 2.15
  const tipOffset = axisLen * 0.5 + 0.18

  return (
    <group name={`orbital-${n}-${shape}-${style}`}>
      {/* 3D Cartesian reference axes */}
      <mesh geometry={resources.axisGeo} material={resources.axisMat} scale={[1, axisLen, 1]} />
      <mesh
        geometry={resources.axisGeo}
        material={resources.axisMat}
        rotation={[0, 0, Math.PI / 2]}
        scale={[1, axisLen, 1]}
      />
      <mesh
        geometry={resources.axisGeo}
        material={resources.axisMat}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1, axisLen, 1]}
      />

      {/* Chemistry X, Y, Z tip labels (x_3d = x_chem, y_3d = z_chem, z_3d = -y_chem) */}
      {resources.xSpriteMat && (
        <sprite material={resources.xSpriteMat} position={[tipOffset, 0, 0]} scale={[0.26, 0.26, 0.26]} />
      )}
      {resources.ySpriteMat && (
        <sprite material={resources.ySpriteMat} position={[0, 0, -tipOffset]} scale={[0.26, 0.26, 0.26]} />
      )}
      {resources.zSpriteMat && (
        <sprite material={resources.zSpriteMat} position={[0, tipOffset, 0]} scale={[0.26, 0.26, 0.26]} />
      )}

      {/* Central nucleus reference point (not to scale) */}
      <mesh geometry={resources.nucleusGeo} material={resources.nucleusMat} />

      {style === 'cloud' && cloudGeo ? (
        <points geometry={cloudGeo} material={resources.cloudMat} />
      ) : (
        geometries && (
          <>
            <mesh geometry={geometries.positive} material={resources.posMat} />
            {geometries.negative && <mesh geometry={geometries.negative} material={resources.negMat} />}
          </>
        )
      )}
    </group>
  )
}

export default OrbitalViewer3D
